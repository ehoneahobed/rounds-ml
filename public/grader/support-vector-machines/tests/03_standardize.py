means, scales = fit_standardizer([[1.0, 7.0], [3.0, 7.0], [5.0, 7.0]])
check("means", means == [3.0, 7.0])
check("population scale", abs(scales[0] - (8.0 / 3.0) ** 0.5) < 1e-12)
check("constant scale", scales[1] == 1.0)
check("transform training fit", transform([[7.0, 7.0]], means, scales)[0][1] == 0.0)
check("held out row", abs(transform([[7.0, 8.0]], means, scales)[0][0] - (4.0 / (8.0 / 3.0) ** 0.5)) < 1e-12)
try:
    fit_standardizer([])
    check("empty", False)
except ValueError:
    check("empty", True)
try:
    transform([[1.0]], [0.0, 0.0], [1.0, 1.0])
    check("wrong width", False)
except ValueError:
    check("wrong width", True)
try:
    transform([[1.0]], [0.0], [0.0])
    check("zero supplied scale", False)
except ValueError:
    check("zero supplied scale", True)
