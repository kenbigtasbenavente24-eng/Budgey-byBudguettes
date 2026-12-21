"""Standalone matcher evaluation script for Budgey collector datasets."""

from __future__ import annotations

import argparse
import csv
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
import sys

import numpy as np
from PIL import Image

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.ml.embedder import get_classifier  # noqa: E402


@dataclass
class SampleRow:
    photo_id: str
    file_name: str
    group_id: str
    item_label: str
    taken_at: datetime | None
    notes: str
    extra: dict[str, str]


def parse_taken_at(raw: str | None) -> datetime | None:
    if not raw:
        return None
    cleaned = raw.strip()
    for fmt in ("%Y-%m-%d %H:%M", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(cleaned, fmt)
        except ValueError:
            continue
    return None


def resolve_image_path(images_root: Path, file_name: str) -> Path:
    direct = images_root / file_name
    if direct.exists():
        return direct
    prefix = file_name.split("_", 1)[0]
    nested = images_root / prefix / file_name
    if nested.exists():
        return nested
    matches = list(images_root.rglob(file_name))
    if matches:
        return matches[0]
    raise FileNotFoundError(f"Could not locate image for {file_name} under {images_root}")


def load_rows(csv_path: Path) -> list[SampleRow]:
    rows: list[SampleRow] = []
    known = {"photo_id", "file_name", "group_id", "item_label", "taken_at", "notes"}
    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for idx, rec in enumerate(reader, start=1):
            file_name = (rec.get("file_name") or "").strip()
            if not file_name:
                continue
            extra = {k: (v or "").strip() for k, v in rec.items() if k not in known}
            rows.append(
                SampleRow(
                    photo_id=(rec.get("photo_id") or f"row_{idx}").strip(),
                    file_name=file_name,
                    group_id=(rec.get("group_id") or "").strip(),
                    item_label=(rec.get("item_label") or "").strip(),
                    taken_at=parse_taken_at(rec.get("taken_at")),
                    notes=(rec.get("notes") or "").strip(),
                    extra=extra,
                )
            )
    return rows


def is_unsure(row: SampleRow) -> bool:
    blob = " ".join([row.group_id, row.item_label, row.notes, *row.extra.values()]).upper()
    return "UNSURE" in blob


def evaluate_thresholds(
    rows: list[SampleRow],
    embeddings: np.ndarray,
    thresholds: list[float],
    same_month_only: bool,
) -> None:
    valid_indices = [i for i, r in enumerate(rows) if not is_unsure(r) and r.group_id]
    unsure_count = len(rows) - len(valid_indices)
    print(f"Loaded {len(rows)} rows | Evaluable: {len(valid_indices)} | Excluded UNSURE/unlabeled: {unsure_count}")

    pairs: list[tuple[int, int, float, bool]] = []
    for a_pos in range(len(valid_indices)):
        i = valid_indices[a_pos]
        for b_pos in range(a_pos + 1, len(valid_indices)):
            j = valid_indices[b_pos]
            if same_month_only and rows[i].taken_at and rows[j].taken_at:
                if (rows[i].taken_at.year, rows[i].taken_at.month) != (
                    rows[j].taken_at.year,
                    rows[j].taken_at.month,
                ):
                    continue
            sim = float(np.dot(embeddings[i], embeddings[j]))
            is_pos = rows[i].group_id == rows[j].group_id
            pairs.append((i, j, sim, is_pos))

    total_pos = sum(1 for _, _, _, is_pos in pairs if is_pos)
    total_neg = len(pairs) - total_pos
    print(f"Pairs evaluated: {len(pairs)} (positives={total_pos}, negatives={total_neg})\n")

    for thresh in thresholds:
        tp = fp = fn = tn = 0
        false_positives: list[tuple[float, SampleRow, SampleRow]] = []
        false_negatives: list[tuple[float, SampleRow, SampleRow]] = []

        for i, j, sim, is_pos in pairs:
            pred = sim >= thresh
            if pred and is_pos:
                tp += 1
            elif pred and not is_pos:
                fp += 1
                false_positives.append((sim, rows[i], rows[j]))
            elif not pred and is_pos:
                fn += 1
                false_negatives.append((sim, rows[i], rows[j]))
            else:
                tn += 1

        precision = tp / (tp + fp) if (tp + fp) else 0.0
        recall = tp / (tp + fn) if (tp + fn) else 0.0
        f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

        print(f"Threshold >= {thresh:.2f}: P={precision:.3f} R={recall:.3f} F1={f1:.3f} (TP={tp} FP={fp} FN={fn} TN={tn})")

        false_positives.sort(key=lambda x: -x[0])
        for sim, r1, r2 in false_positives[:3]:
            print(f"  [FP {sim:.3f}] {r1.file_name} ({r1.group_id}:{r1.item_label}) vs {r2.file_name} ({r2.group_id}:{r2.item_label})")

        false_negatives.sort(key=lambda x: x[0])
        for sim, r1, r2 in false_negatives[:3]:
            print(f"  [FN {sim:.3f}] {r1.file_name} ({r1.group_id}:{r1.item_label}) vs {r2.file_name} ({r2.group_id}:{r2.item_label})")
        print()


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate Budgey CNN matcher embeddings.")
    parser.add_argument("--csv", required=True, type=Path, help="Path to collector CSV.")
    parser.add_argument("--images", required=True, type=Path, help="Root folder containing collector images.")
    parser.add_argument("--thresholds", nargs="+", type=float, default=[0.80, 0.85, 0.90])
    parser.add_argument("--same-month-only", action="store_true", help="Only compare pairs within the same local calendar month.")
    args = parser.parse_args()

    rows = load_rows(args.csv)
    embedder = get_classifier()

    vecs: list[np.ndarray] = []
    for row in rows:
        img_path = resolve_image_path(args.images, row.file_name)
        with Image.open(img_path) as img:
            vecs.append(embedder.embed(img))

    matrix = np.vstack(vecs) if vecs else np.empty((0, 512), dtype=np.float32)
    evaluate_thresholds(rows, matrix, args.thresholds, args.same_month_only)


if __name__ == "__main__":
    main()