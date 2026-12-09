"""Reference implementation for the Rounds support-vector-machines module.

The core exercises intentionally use only the Python standard library.  The
functions below are also the precise contracts used by the browser checkers.
"""

from __future__ import annotations

import math
import random
from collections.abc import Callable


def _validate_vector_pair(left: list[float], right: list[float]) -> None:
    if not left or not right:
        raise ValueError("vectors must not be empty")
    if len(left) != len(right):
        raise ValueError("vectors must have the same length")


def _validate_matrix(X: list[list[float]], y: list[int] | None = None) -> int:
    if not X:
        raise ValueError("X must not be empty")
    width = len(X[0])
    if width == 0:
        raise ValueError("X must have at least one feature")
    if any(len(row) != width for row in X):
        raise ValueError("X rows must have the same length")
    if y is not None:
        if len(X) != len(y):
            raise ValueError("X and y must have the same length")
        if any(label not in (-1, 1) for label in y):
            raise ValueError("labels must be -1 or 1")
    return width


def decision_score(w: list[float], b: float, x: list[float]) -> float:
    """Return the signed distance before normalization: w dot x + b."""
    if not w or not x or len(w) != len(x):
        raise ValueError("vectors must be non-empty and have the same length")
    return sum(weight * value for weight, value in zip(w, x)) + b


def predict_side(w: list[float], b: float, x: list[float]) -> int:
    """Classify by sign.  A point exactly on the boundary is positive (+1)."""
    return 1 if decision_score(w, b, x) >= 0.0 else -1


def functional_margin(w: list[float], b: float, x: list[float], y: int) -> float:
    """Return y * (w dot x + b) for a label encoded as -1 or +1."""
    if y not in (-1, 1):
        raise ValueError("y must be -1 or 1")
    if not w or not x or len(w) != len(x):
        raise ValueError("vectors must be non-empty and have the same length")
    return y * (sum(weight * value for weight, value in zip(w, x)) + b)


def geometric_margin(w: list[float], b: float, x: list[float], y: int) -> float:
    """Return functional margin divided by ||w||."""
    if not w or not x or len(w) != len(x):
        raise ValueError("vectors must be non-empty and have the same length")
    norm = math.sqrt(sum(weight * weight for weight in w))
    if norm == 0.0:
        raise ValueError("w must not be the zero vector")
    return functional_margin(w, b, x, y) / norm


def find_support_vectors(
    w: list[float], b: float, X: list[list[float]], y: list[int], tolerance: float = 1e-9
) -> list[int]:
    """Return indices whose functional margin is within tolerance of one."""
    if not X or not X[0] or len(X) != len(y):
        raise ValueError("X and y must be non-empty and the same length")
    width = len(X[0])
    if any(len(row) != width for row in X) or any(label not in (-1, 1) for label in y):
        raise ValueError("X rows must agree and labels must be -1 or 1")
    if not w or len(w) != width:
        raise ValueError("w and X rows must have the same length")
    if tolerance < 0.0:
        raise ValueError("tolerance must be non-negative")
    return [
        index
        for index, (row, label) in enumerate(zip(X, y))
        if abs(functional_margin(w, b, row, label) - 1.0) <= tolerance
    ]


def hinge_loss(y: int, score: float) -> float:
    """Return max(0, 1 - y * score) for a -1/+1 target."""
    if y not in (-1, 1):
        raise ValueError("y must be -1 or 1")
    return max(0.0, 1.0 - y * score)


def soft_margin_objective(w: list[float], b: float, X: list[list[float]], y: list[int], C: float) -> float:
    """Return 1/2 ||w||^2 + C times the total hinge loss."""
    if not X or not X[0] or len(X) != len(y):
        raise ValueError("X and y must be non-empty and the same length")
    width = len(X[0])
    if any(len(row) != width for row in X) or any(label not in (-1, 1) for label in y):
        raise ValueError("X rows must agree and labels must be -1 or 1")
    if not w or len(w) != width:
        raise ValueError("w and X rows must have the same length")
    if C < 0.0:
        raise ValueError("C must be non-negative")
    penalties = sum(
        hinge_loss(label, sum(weight * value for weight, value in zip(w, row)) + b)
        for row, label in zip(X, y)
    )
    return 0.5 * sum(weight * weight for weight in w) + C * penalties


def fit_standardizer(X: list[list[float]]) -> tuple[list[float], list[float]]:
    """Fit column means and population standard deviations on training rows."""
    if not X:
        raise ValueError("X must not be empty")
    width = len(X[0])
    if width == 0 or any(len(row) != width for row in X):
        raise ValueError("X rows must be non-empty and have the same length")
    n_rows = len(X)
    means = [sum(row[column] for row in X) / n_rows for column in range(width)]
    scales = []
    for column, mean in enumerate(means):
        variance = sum((row[column] - mean) ** 2 for row in X) / n_rows
        scale = math.sqrt(variance)
        scales.append(scale if scale != 0.0 else 1.0)
    return means, scales


def transform(X: list[list[float]], means: list[float], scales: list[float]) -> list[list[float]]:
    """Standardize rows with already-fitted means and scales; do not refit."""
    if not means or not scales or len(means) != len(scales):
        raise ValueError("means and scales must be non-empty and the same length")
    if any(scale == 0.0 for scale in scales):
        raise ValueError("scales must not contain zero")
    width = len(means)
    if any(len(row) != width for row in X):
        raise ValueError("X rows must match means and scales")
    return [[(value - means[column]) / scales[column] for column, value in enumerate(row)] for row in X]


def train_linear_svm(
    X: list[list[float]],
    y: list[int],
    C: float = 1.0,
    epochs: int = 20,
    learning_rate: float = 0.1,
    seed: int = 0,
) -> tuple[list[float], float]:
    """Train a linear soft-margin SVM with deterministic SGD subgradients.

    Epoch ``e`` uses ``learning_rate / (1 + e)``.  One ``random.Random(seed)``
    instance is created before training and reused to shuffle row indices each
    epoch.  The objective is
    ``0.5 * ||w||^2 + C * sum(hinge losses)``.
    """
    if not X or not X[0] or len(X) != len(y):
        raise ValueError("X and y must be non-empty and the same length")
    width = len(X[0])
    if any(len(row) != width for row in X) or any(label not in (-1, 1) for label in y):
        raise ValueError("X rows must agree and labels must be -1 or 1")
    if C < 0.0 or epochs < 1 or learning_rate <= 0.0:
        raise ValueError("C must be non-negative, epochs positive, and learning_rate positive")
    rng = random.Random(seed)
    w = [0.0] * width
    b = 0.0
    for epoch in range(epochs):
        step = learning_rate / (1 + epoch)
        order = list(range(len(X)))
        rng.shuffle(order)
        for index in order:
            row, label = X[index], y[index]
            margin = label * (sum(weight * value for weight, value in zip(w, row)) + b)
            for column in range(width):
                w[column] -= step * w[column]
            if margin < 1.0:
                for column in range(width):
                    w[column] += step * C * label * row[column]
                b += step * C * label
    return w, b


def linear_kernel(x: list[float], z: list[float]) -> float:
    """Return x dot z."""
    if not x or not z or len(x) != len(z):
        raise ValueError("vectors must be non-empty and have the same length")
    return sum(left * right for left, right in zip(x, z))


def polynomial_kernel(x: list[float], z: list[float], degree: int = 2, coef0: float = 1.0) -> float:
    """Return (x dot z + coef0) raised to an integer positive degree."""
    if degree < 1:
        raise ValueError("degree must be at least one")
    return (linear_kernel(x, z) + coef0) ** degree


def rbf_kernel(x: list[float], z: list[float], gamma: float = 1.0) -> float:
    """Return exp(-gamma * squared Euclidean distance)."""
    if not x or not z or len(x) != len(z):
        raise ValueError("vectors must be non-empty and have the same length")
    if gamma <= 0.0:
        raise ValueError("gamma must be positive")
    squared_distance = sum((left - right) ** 2 for left, right in zip(x, z))
    return math.exp(-gamma * squared_distance)


def kernel_matrix(
    X: list[list[float]], Z: list[list[float]], kernel
) -> list[list[float]]:
    """Return K where K[i][j] is kernel(X[i], Z[j])."""
    if not X or not Z or not X[0] or not Z[0]:
        raise ValueError("X and Z must be non-empty matrices")
    if any(len(row) != len(X[0]) for row in X) or any(len(row) != len(Z[0]) for row in Z):
        raise ValueError("matrix rows must have the same length")
    if len(X[0]) != len(Z[0]):
        raise ValueError("X and Z rows must have the same length")
    return [[kernel(x, z) for z in Z] for x in X]
