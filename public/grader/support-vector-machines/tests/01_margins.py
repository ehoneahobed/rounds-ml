check("functional", abs(functional_margin([1.0, 0.0], 0.0, [-1.0, 4.0], -1) - 1.0) < 1e-12)
check("geometric", abs(geometric_margin([3.0, 4.0], 0.0, [1.0, 0.0], 1) - 0.6) < 1e-12)
X = [[1.0, 0.0], [-1.0, 0.0], [2.0, 0.0], [1.0 + 5e-10, 0.0]]
y = [1, -1, 1, 1]
check("support indices", find_support_vectors([1.0, 0.0], 0.0, X, y) == [0, 1, 3])
check(
    "custom tolerance",
    find_support_vectors([1.0, 0.0], 0.0, X, y, tolerance=1e-10) == [0, 1],
)
try:
    geometric_margin([0.0], 0.0, [1.0], 1)
    check("zero normal", False)
except ValueError:
    check("zero normal", True)
try:
    find_support_vectors([1.0], 0.0, [[1.0]], [])
    check("mismatched labels", False)
except ValueError:
    check("mismatched labels", True)
try:
    find_support_vectors([1.0], 0.0, [[1.0]], [0])
    check("invalid support-vector label", False)
except ValueError:
    check("invalid support-vector label", True)
