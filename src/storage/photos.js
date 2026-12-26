// src/storage/photos.js
// Photos are saved as Blobs. In memory an entry's photo stays a string usable
// in <img src>: a blob: URL for saved photos, a data URL for new ones.

const blobByUrl = new Map();

// Data URL -> Blob. Throws if the data is damaged.
// Takes: a data URL string. Returns: a Blob.
export function dataUrlToBlob(dataUrl) {
  const comma = dataUrl.indexOf(",");
  const meta = dataUrl.slice(5, comma);
  const data = dataUrl.slice(comma + 1);
  const bytes = meta.endsWith(";base64")
    ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
    : new TextEncoder().encode(decodeURIComponent(data));
  return new Blob([bytes], { type: meta.split(";")[0] });
}

// In-memory entry -> the record to save.
// Takes: an entry. Returns: a copy with the photo as a Blob (or the entry as is).
export function toRecord(entry) {
  const { photo } = entry;
  if (typeof photo !== "string") return entry;
  if (photo.startsWith("data:")) return { ...entry, photo: dataUrlToBlob(photo) };
  if (blobByUrl.has(photo)) return { ...entry, photo: blobByUrl.get(photo) };
  return entry;
}

// Saved record -> in-memory entry. Creates a blob: URL for the photo.
// Takes: a database record. Returns: an entry whose photo can go in <img src>.
// Side effects: remembers the URL so it can be saved or freed later.
export function fromRecord(record) {
  if (!(record.photo instanceof Blob)) return record;
  const url = URL.createObjectURL(record.photo);
  blobByUrl.set(url, record.photo);
  return { ...record, photo: url };
}

// Frees the blob: URL of a deleted entry.
// Takes: a photo URL. Returns: nothing. Side effects: that URL stops working.
export function releasePhoto(url) {
  if (blobByUrl.delete(url)) URL.revokeObjectURL(url);
}
