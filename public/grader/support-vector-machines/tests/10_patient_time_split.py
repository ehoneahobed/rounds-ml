import os
import pandas as pd

df = pd.read_csv(os.path.join(os.environ.get("ROUNDS_DATA", "/data"), "admissions.csv"), parse_dates=["admission_time"])
extra = df.iloc[:2].copy()
extra["admission_time"] = extra["admission_time"] + pd.Timedelta(days=800)
# Keep the repeats at the end deliberately. A tempting row-based ``iloc`` split
# puts these new rows in test while leaving their original admissions in train.
# This makes the leakage test deterministic instead of relying on a shuffle.
rows = pd.concat([df, extra], ignore_index=False)
train, test = patient_time_split(rows)
check("each patient stays entirely on one side", set(train.patient_id).isdisjoint(set(test.patient_id)), "")
check("latest quarter of patients is held out", len(test.patient_id.unique()) == 150, str(len(test.patient_id.unique())))
check("later repeat of an early patient stays in train", set(extra.patient_id).issubset(set(train.patient_id)), "")
try:
    patient_time_split(rows, 1.0)
    check("invalid fraction raises ValueError", False, "")
except ValueError:
    check("invalid fraction raises ValueError", True, "")
