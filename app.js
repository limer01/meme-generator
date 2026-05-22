const canvas = document.getElementById("meme-canvas");
const ctx = canvas.getContext("2d");
const emptyState = document.getElementById("empty-state");
const downloadBtn = document.getElementById("download-btn");
const topTextInput = document.getElementById("top-text");
const bottomTextInput = document.getElementById("bottom-text");
const fontSizeInput = document.getElementById("font-size");
const fontSizeValue = document.getElementById("font-size-value");
const imageUpload = document.getElementById("image-upload");
const templateGrid = document.getElementById("template-grid");

const PADDING = 10;
const MAX_TEXT_WIDTH_RATIO = 0.9;

let currentImage = null;
let objectUrl = null;

function revokeObjectUrl() {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
}

function loadImage(src, isObjectUrl = false) {
  revokeObjectUrl();
  if (isObjectUrl) {
    objectUrl = src;
  }

  const img = new Image();
  img.onload = () => {
    currentImage = img;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.classList.add("visible");
    emptyState.classList.add("hidden");
    downloadBtn.disabled = false;
    renderMeme();
  };
  img.onerror = () => {
    currentImage = null;
    downloadBtn.disabled = true;
    alert("Could not load image. Try another file or template.");
  };
  img.src = src;
}

function wrapText(text, maxWidth, fontSize) {
  const words = text.split(/\s+/);
  const lines = [];
  let currentLine = "";

  ctx.font = `bold ${fontSize}px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif`;

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function fitFontSize(text, maxWidth, startSize) {
  let size = startSize;
  const minSize = 16;
  ctx.font = `bold ${size}px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif`;

  while (size > minSize) {
    const lines = wrapText(text, maxWidth, size);
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    if (widest <= maxWidth) {
      return { fontSize: size, lines };
    }
    size -= 2;
    ctx.font = `bold ${size}px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif`;
  }

  return { fontSize: minSize, lines: wrapText(text, maxWidth, minSize) };
}

function drawOutlinedText(lines, centerX, startY, fontSize, baseline) {
  const lineHeight = fontSize * 1.15;
  ctx.font = `bold ${fontSize}px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = baseline;
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.strokeStyle = "black";
  ctx.fillStyle = "white";
  ctx.lineWidth = Math.max(2, fontSize / 12);

  lines.forEach((line, index) => {
    let y;
    if (baseline === "top") {
      y = startY + index * lineHeight;
    } else {
      y = startY - (lines.length - 1 - index) * lineHeight;
    }
    ctx.strokeText(line, centerX, y);
    ctx.fillText(line, centerX, y);
  });
}

function renderMeme() {
  if (!currentImage) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(currentImage, 0, 0);

  const baseFontSize = parseInt(fontSizeInput.value, 10);
  const maxWidth = canvas.width * MAX_TEXT_WIDTH_RATIO;
  const centerX = canvas.width / 2;

  const topRaw = topTextInput.value.trim();
  if (topRaw) {
    const topText = topRaw.toUpperCase();
    const { fontSize, lines } = fitFontSize(topText, maxWidth, baseFontSize);
    drawOutlinedText(lines, centerX, PADDING, fontSize, "top");
  }

  const bottomRaw = bottomTextInput.value.trim();
  if (bottomRaw) {
    const bottomText = bottomRaw.toUpperCase();
    const { fontSize, lines } = fitFontSize(bottomText, maxWidth, baseFontSize);
    drawOutlinedText(lines, centerX, canvas.height - PADDING, fontSize, "bottom");
  }
}

function setSelectedTemplate(button) {
  templateGrid.querySelectorAll(".template-thumb").forEach((thumb) => {
    thumb.classList.remove("selected");
    thumb.setAttribute("aria-selected", "false");
  });
  if (button) {
    button.classList.add("selected");
    button.setAttribute("aria-selected", "true");
  }
}

templateGrid.addEventListener("click", (e) => {
  const thumb = e.target.closest(".template-thumb");
  if (!thumb) return;

  imageUpload.value = "";
  setSelectedTemplate(thumb);
  loadImage(thumb.dataset.src);
});

imageUpload.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setSelectedTemplate(null);
  loadImage(URL.createObjectURL(file), true);
});

topTextInput.addEventListener("input", renderMeme);
bottomTextInput.addEventListener("input", renderMeme);

fontSizeInput.addEventListener("input", () => {
  fontSizeValue.textContent = fontSizeInput.value;
  renderMeme();
});

downloadBtn.addEventListener("click", () => {
  if (!currentImage) return;

  const link = document.createElement("a");
  link.download = "meme.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

setSelectedTemplate(templateGrid.querySelector(".template-thumb"));
loadImage("assets/templates/template1.svg");
