require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express();
const upload = multer({ dest: '/tmp/yank-ai-uploads', limits: { fileSize: 10 * 1024 * 1024 } });
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'YANK AI' }));
app.post('/api/generate', upload.single('image'), async (req, res) => {
  if (!process.env.FAL_KEY) return res.status(503).json({ error: 'AI provider is not configured yet. Add FAL_KEY to your hosting environment variables.' });
  if (!req.body.prompt) return res.status(400).json({ error: 'A video prompt is required.' });
  // Provider integration is intentionally not guessed: configure a supported model endpoint
  // and request schema before enabling paid generation.
  return res.status(501).json({ error: 'The server is connected to its API-key configuration, but a video model endpoint has not yet been configured. Set FAL_MODEL and implement its documented request schema before enabling generation.' });
});
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || 'Upload error.' });
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`YANK AI running on port ${port}`));
