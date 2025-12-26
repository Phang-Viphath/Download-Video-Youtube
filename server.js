const express = require('express');
const bodyParser = require('body-parser');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000;

app.use(express.static(__dirname));
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/download', (req, res) => {
  const videoURL = req.body.url;
  if (!videoURL.includes('youtube.com') && !videoURL.includes('youtu.be')) {
    return res.status(400).send('Invalid YouTube URL');
  }

  const outputPath = path.join(__dirname, 'video.mp4');
  const ytDlpPath = path.join(__dirname, 'yt-dlp.exe');

  execFile(ytDlpPath, [videoURL, '-o', outputPath, '-f', 'bestvideo+bestaudio/best', '--merge-output-format', 'mp4'], (err, stdout, stderr) => {
    if (err) {
      console.error('Error downloading video:', stderr);
      return res.status(500).send(`Error downloading video: ${stderr}`);
    }

    res.download(outputPath, 'video.mp4', (downloadErr) => {
      if (downloadErr) {
        console.error('Error sending file:', downloadErr);
        res.status(500).send('Error downloading video');
      }
      fs.unlink(outputPath, (unlinkErr) => {
        if (unlinkErr) console.error('Error deleting file:', unlinkErr);
      });
    });
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});