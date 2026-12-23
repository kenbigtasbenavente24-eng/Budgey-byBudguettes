// src/shared/image.js

// Shrink photos so many of them fit in browser storage.
// Takes a photo data URL; resolves to a JPEG data URL whose longest side is at
// most maxSide, or to the original if it cannot be read as an image.
// Also takes: maxSide, in pixels (900 if not given).
export function shrinkPhoto(dataUrl, maxSide = 900) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
