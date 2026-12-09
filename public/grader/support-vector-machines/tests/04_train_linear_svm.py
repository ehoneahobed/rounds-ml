X = [[-2.0], [-1.0], [1.0], [2.0]]
y = [-1, -1, 1, 1]
w, b = train_linear_svm(X, y, C=1.0, epochs=10, learning_rate=0.1, seed=7)
w_again, b_again = train_linear_svm(X, y, C=1.0, epochs=10, learning_rate=0.1, seed=7)
check("weight shape", isinstance(w, list) and len(w) == 1)
check("deterministic weights", w == w_again and b == b_again)
check("separates simple data", [1 if w[0] * row[0] + b >= 0 else -1 for row in X] == y)
# This exact first epoch makes the per-row update order observable.
w_one, b_one = train_linear_svm([[-1.0], [1.0]], [-1, 1], C=1.0, epochs=1, learning_rate=0.1, seed=0)
check("specified first epoch", abs(w_one[0] - 0.19) < 1e-12 and abs(b_one) < 1e-12)
# This multi-epoch result pins down the persistent seeded RNG and decaying step
# schedule. Recreating Random(seed) per epoch, using global randomness, or
# keeping a constant step produces different parameters.
w_exact, b_exact = train_linear_svm(X, y, C=1.0, epochs=3, learning_rate=0.1, seed=7)
check(
    "specified multi-epoch recipe",
    abs(w_exact[0] - 0.5651667674110094) < 1e-12
    and abs(b_exact - 0.03333333333333333) < 1e-12,
)
try:
    train_linear_svm([], [], seed=0)
    check("empty", False)
except ValueError:
    check("empty", True)
try:
    train_linear_svm([[1.0]], [0])
    check("labels", False)
except ValueError:
    check("labels", True)
try:
    train_linear_svm([[1.0]], [1], epochs=0)
    check("epochs", False)
except ValueError:
    check("epochs", True)
