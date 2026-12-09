import math

check("linear", linear_kernel([1.0, 2.0], [3.0, 4.0]) == 11.0)
check("polynomial defaults", polynomial_kernel([1.0], [2.0]) == 9.0)
check("polynomial parameters", polynomial_kernel([1.0], [2.0], degree=3, coef0=1.0) == 27.0)
check("rbf", abs(rbf_kernel([0.0], [1.0], gamma=2.0) - math.exp(-2.0)) < 1e-12)
matrix = kernel_matrix([[1.0], [2.0]], [[3.0], [4.0]], linear_kernel)
check("matrix shape and values", matrix == [[3.0, 4.0], [6.0, 8.0]])
rbf = kernel_matrix([[0.0]], [[1.0]], lambda x, z: rbf_kernel(x, z, gamma=2.0))
check("matrix uses supplied kernel", abs(rbf[0][0] - math.exp(-2.0)) < 1e-12)
try:
    linear_kernel([], [])
    check("empty vectors", False)
except ValueError:
    check("empty vectors", True)
try:
    polynomial_kernel([1.0], [1.0], degree=0)
    check("degree", False)
except ValueError:
    check("degree", True)
try:
    rbf_kernel([1.0], [1.0], gamma=0.0)
    check("gamma", False)
except ValueError:
    check("gamma", True)
try:
    kernel_matrix([[1.0]], [[1.0, 2.0]], linear_kernel)
    check("matrix width", False)
except ValueError:
    check("matrix width", True)
