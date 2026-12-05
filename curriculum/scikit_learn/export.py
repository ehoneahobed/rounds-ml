"""The hour-6 cohort as a hospital export, for the scikit-learn module.

Module 01 reads clean JSON. Module 02 reads what a data warehouse actually
hands you: a CSV with text categories, a lab written as ``not_drawn`` when it
was never ordered, a few blank cells, and the leaky end-of-stay columns still
attached. The clinical rows come from ``curriculum.cohort.generate_cohort``
with the same seeds, so the first 500 admissions of each export are the
module 01 cohorts. The mess is drawn from a separate random stream so it does
not disturb those rows.
"""

from __future__ import annotations

import csv
import random
from pathlib import Path

from curriculum.cohort import generate_cohort

COLUMNS = [
    "patient_id",
    "hospital_id",
    "admission_time",
    "arrival_mode",
    "age",
    "sex",
    "hr",
    "sbp",
    "rr",
    "temp",
    "spo2",
    "lactate",
    "creatinine",
    "wbc",
    "diabetes",
    "heart_failure",
    "lactate_h30",
    "los_days",
    "discharge_disposition",
    "death_in_hospital",
    "icu_transfer",
    "deteriorated",
]


def _arrival_mode(rng: random.Random, deteriorated: int) -> str:
    """Sicker patients arrive by ambulance more often. Known at the door, so legal."""
    draw = rng.random()
    ambulance, transfer = (0.55, 0.15) if deteriorated else (0.25, 0.10)
    if draw < ambulance:
        return "ambulance"
    if draw < ambulance + transfer:
        return "transfer"
    return "walk_in"


def generate_export(n: int = 600, seed: int = 7) -> list[dict]:
    """Rows of the export, as strings and numbers ready for ``csv.DictWriter``.

    Lactate is ``not_drawn`` for about 30% of patients whose lactate was
    normal and 5% of the rest: clinicians order it when they are worried, so
    the gap itself carries signal. About 6% of white counts and 2% of the sex
    field are blank.
    """
    rng = random.Random(seed + 1000)
    rows: list[dict] = []
    for base in generate_cohort(n, seed):
        row = dict(base)
        row["arrival_mode"] = _arrival_mode(rng, base["deteriorated"])
        row["sex"] = "" if rng.random() < 0.02 else ("F" if base["sex"] == 1 else "M")
        missing_lactate = 0.30 if base["lactate"] < 2.0 else 0.05
        if rng.random() < missing_lactate:
            row["lactate"] = "not_drawn"
        if rng.random() < 0.06:
            row["wbc"] = ""
        rows.append({column: row[column] for column in COLUMNS})
    return rows


def write_exports(directory: Path) -> None:
    """Export A (seed 7) is shown to the student. Export B (seed 11) is held out."""
    directory.mkdir(parents=True, exist_ok=True)
    for name, seed in (("admissions.csv", 7), ("admissions_b.csv", 11)):
        with (directory / name).open("w", encoding="utf-8", newline="") as handle:
            writer = csv.DictWriter(handle, fieldnames=COLUMNS, lineterminator="\n")
            writer.writeheader()
            writer.writerows(generate_export(600, seed))


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    write_exports(root / "public" / "data")
    print(f"wrote admissions exports to {root / 'public' / 'data'}")
