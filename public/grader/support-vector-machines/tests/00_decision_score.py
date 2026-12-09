score = decision_score([2.0, -1.0], 0.5, [3.0, 4.0])
check("dot plus bias", abs(score - 2.5) < 1e-12)
check("positive side", predict_side([1.0], 0.0, [0.2]) == 1)
check("negative side", predict_side([1.0], -0.1, [0.0]) == -1)
check("boundary is positive", predict_side([1.0], 0.0, [0.0]) == 1)
try:
    decision_score([], 0.0, [])
    check("empty vectors", False)
except ValueError:
    check("empty vectors", True)
try:
    decision_score([1.0], 0.0, [1.0, 2.0])
    check("mismatched vectors", False)
except ValueError:
    check("mismatched vectors", True)
