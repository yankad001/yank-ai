const form = document.getElementById("generatorForm");
const promptInput = document.getElementById("prompt");
const charCount = document.getElementById("charCount");
const modeButtons = document.querySelectorAll(".mode-btn");
const imageField = document.getElementById("imageField");
const imageOptions = document.getElementById("imageOptions");
const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const uploadBox = document.getElementById("uploadBox");
const removeImage = document.getElementById("removeImage");
const generateBtn = document.getElementById("generateBtn");
const placeholder = document.getElementById("placeholder");
const loadingState = document.getElementById("loadingState");
const loadingMessage = document.getElementById("loadingMessage");
const resultVideo = document.getElementById("resultVideo");
const resultActions = document.getElementById("resultActions");
const downloadLink = document.getElementById("downloadLink");
const errorBox = document.getElementById("errorBox");

let mode = "text";
let selectedImage = null;
let previewObjectUrl = null;

modeButtons.forEach(button => {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    modeButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });
    imageField.classList.toggle("hidden", mode !== "image");
    imageOptions.classList.toggle("hidden", mode !== "image");
    clearResult();
  });
});

promptInput.addEventListener("input", () => {
  charCount.textContent = `${promptInput.value.length} / 2000`;
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    showError("Please select a JPG, PNG or WEBP image.");
    imageInput.value = "";
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showError("That image is larger than 10 MB. Please choose a smaller image.");
    imageInput.value = "";
    return;
  }
  selectedImage = file;
  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
  previewObjectUrl = URL.createObjectURL(file);
  imagePreview.src = previewObjectUrl;
  imagePreview.classList.remove("hidden");
  uploadBox.querySelector(".upload-icon").classList.add("hidden");
  uploadBox.querySelector("strong").classList.add("hidden");
  uploadBox.querySelector("small").classList.add("hidden");
  removeImage.classList.remove("hidden");
  hideError();
});

removeImage.addEventListener("click", () => {
  selectedImage = null;
  imageInput.value = "";
  imagePreview.removeAttribute("src");
  imagePreview.classList.add("hidden");
  uploadBox.querySelector(".upload-icon").classList.remove("hidden");
  uploadBox.querySelector("strong").classList.remove("hidden");
  uploadBox.querySelector("small").classList.remove("hidden");
  removeImage.classList.add("hidden");
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return showError("Please describe the video you want to create.");
  if (mode === "image" && !selectedImage) return showError("Please upload an image to animate.");

  clearResult();
  hideError();
  setBusy(true);
  placeholder.classList.add("hidden");
  loadingState.classList.remove("hidden");
  loadingMessage.textContent = "Sending your idea to the AI model…";

  const body = new FormData();
  body.append("prompt", prompt);
  body.append("mode", mode);
  body.append("style", document.getElementById("style").value);
  body.append("aspectRatio", document.getElementById("ratio").value);
  body.append("duration", document.getElementById("duration").value);
  body.append("resolution", document.getElementById("resolution").value);
  if (selectedImage) body.append("image", selectedImage);

  try {
    loadingMessage.textContent = "The AI is creating your video. This may take a few minutes…";
    const response = await fetch("/api/generate", { method: "POST", body });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Video generation failed. Please try again.");
    if (!data.videoUrl) throw new Error("The AI provider did not return a video link.");
    loadingState.classList.add("hidden");
    resultVideo.src = data.videoUrl;
    resultVideo.classList.remove("hidden");
    downloadLink.href = data.videoUrl;
    downloadLink.setAttribute("download", "yank-ai-video.mp4");
    resultActions.classList.remove("hidden");
  } catch (error) {
    loadingState.classList.add("hidden");
    placeholder.classList.remove("hidden");
    showError(error.message || "Something went wrong.");
  } finally {
    setBusy(false);
  }
});

function setBusy(busy) {
  generateBtn.disabled = busy;
  generateBtn.innerHTML = busy ? "<span>✦</span> Generating…" : '<span>✦</span> Generate video <span class="arrow">→</span>';
}
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}
function hideError() { errorBox.classList.add("hidden"); errorBox.textContent = ""; }
function clearResult() {
  resultVideo.pause();
  resultVideo.removeAttribute("src");
  resultVideo.load();
  resultVideo.classList.add("hidden");
  resultActions.classList.add("hidden");
  placeholder.classList.remove("hidden");
  loadingState.classList.add("hidden");
  hideError();
}
