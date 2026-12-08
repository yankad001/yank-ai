const $ = id => document.getElementById(id);
$('year').textContent = new Date().getFullYear();
$('mode').addEventListener('change', () => {
  $('imageBox').hidden = $('mode').value !== 'image';
});
$('generate').addEventListener('click', async () => {
  const prompt = $('prompt').value.trim();
  if (!prompt) { $('status').textContent = 'Please describe the video first.'; return; }
  const file = $('image').files[0];
  if ($('mode').value === 'image' && !file) { $('status').textContent = 'Please choose an image.'; return; }
  const button = $('generate');
  button.disabled = true;
  $('status').textContent = 'Submitting your request…';
  try {
    const body = new FormData();
    body.append('prompt', prompt);
    body.append('mode', $('mode').value);
    body.append('aspectRatio', $('ratio').value);
    body.append('duration', $('duration').value);
    body.append('style', $('style').value);
    if (file) body.append('image', file);
    const response = await fetch('/api/generate', { method: 'POST', body });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Generation request failed.');
    if (data.videoUrl) showVideo(data.videoUrl);
    else if (data.statusUrl) {
      $('status').textContent = 'Request accepted. Checking for your video…';
      await pollStatus(data.statusUrl);
    } else {
      $('status').textContent = data.message || 'Request accepted by the provider.';
    }
  } catch (error) {
    $('status').textContent = error.message;
  } finally { button.disabled = false; }
});
async function pollStatus(url) {
  for (let i = 0; i < 60; i++) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const response = await fetch(url);
    const data = await response.json();
    if (data.videoUrl) { showVideo(data.videoUrl); $('status').textContent = 'Your video is ready.'; return; }
    if (data.status === 'failed') throw new Error(data.error || 'The provider could not generate this video.');
    $('status').textContent = `Generating… (${i + 1}/60)`;
  }
  $('status').textContent = 'Still processing. Check again later.';
}
function showVideo(url) {
  $('preview').innerHTML = '';
  const video = document.createElement('video');
  video.controls = true; video.playsInline = true; video.src = url;
  $('preview').appendChild(video);
  $('download').href = url; $('download').hidden = false;
    }
