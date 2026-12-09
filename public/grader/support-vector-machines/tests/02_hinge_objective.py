check("outside margin", hinge_loss(1, 2.0) == 0.0)
check("inside margin", abs(hinge_loss(1, 0.25) - 0.75) < 1e-12)
check("wrong side", abs(hinge_loss(-1, 0.5) - 1.5) < 1e-12)
value = soft_margin_objective([1.0], 0.0, [[2.0], [-0.5]], [1, -1], 2.0)
check("objective", abs(value - 1.5) < 1e-12)
try:
    hinge_loss(0, 1.0)
    check("label", False)
except ValueError:
    check("label", True)
try:
    soft_margin_objective([1.0], 0.0, [], [], 1.0)
    check("empty", False)
except ValueError:
    check("empty", True)
try:
    soft_margin_objective([1.0], 0.0, [[1.0]], [1], -1.0)
    check("negative C", False)
except ValueError:
    check("negative C", True)
