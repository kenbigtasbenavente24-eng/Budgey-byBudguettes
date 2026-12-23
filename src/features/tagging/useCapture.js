// src/features/tagging/useCapture.js
import { useRef, useState } from "react";
import { classifyForTag } from "../../shared/api";
import { shrinkPhoto } from "../../shared/image";

// The photo waiting to be tagged and the classifier's answer for it.
// Returns: the photo, classifier state, capture and clear.
export function useCapture() {
  const [pendingPhoto, setPendingPhoto] = useState(null);
  const [classification, setClassification] = useState(null);
  const classifyId = useRef(0); // so a late answer for an older photo is ignored

  // New photo: open the tag screen right away, and ask the classifier for a
  // category in the background. If the backend is off or fails, the user just
  // picks the category themselves like before.
  // Takes: a photo data URL. Side effects: calls the classifier.
  const capture = (photo) => {
    const id = ++classifyId.current;
    setClassification({ status: "loading" });
    setPendingPhoto(photo);
    shrinkPhoto(photo)
      .then(classifyForTag)
      .then((result) => {
        if (id === classifyId.current) {
          setClassification({ status: "done", ...result });
        }
      })
      .catch((err) => {
        console.warn("Classifier unavailable:", err);
        if (id === classifyId.current) setClassification({ status: "error" });
      });
  };

  // Forgets the waiting photo.
  const clear = () => setPendingPhoto(null);

  return { pendingPhoto, classification, capture, clear };
}
