import io

from fastapi import APIRouter, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from app.config import settings
from app.ml.embedder import get_classifier
from app.schemas import EmbedResponse

router = APIRouter(prefix="/v1", tags=["cnn"])

def _read_image(file: UploadFile) -> Image.Image:
    data = file.file.read(settings.max_upload_bytes + 1)
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(413, "Image too large")
    try:
        image = Image.open(io.BytesIO(data))
        image.load()
    except (UnidentifiedImageError, OSError):
        raise HTTPException(415, "Unsupported or corrupt image")
    return image

@router.post("/classify", response_model=dict)
def classify_image(file: UploadFile = File(...)):
    """Take an uploaded product photo, run it through the fine-tuned ResNet18 classifier,
    and return the predicted category and confidence."""
    image = _read_image(file)
    classifier = get_classifier()
    result = classifier.classify(image)
    return {
        "model": classifier.name,
        **result
    }

@router.post("/embed", response_model=EmbedResponse)
def embed_image(file: UploadFile = File(...)):
    """Take an uploaded product photo and return an L2-normalized 512-dim embedding."""
    image = _read_image(file)
    embedder = get_classifier()
    vector = embedder.embed(image)
    return EmbedResponse(
        embedding=vector.tolist(),
        dim=int(vector.shape[0]),
        model=embedder.name,
    )