"""Unit tests for the support-vector-machines reference solution."""

from __future__ import annotations

import unittest

from curriculum.support_vector_machines.reference_solution import (
    decision_score, find_support_vectors, fit_standardizer, geometric_margin,
    hinge_loss, kernel_matrix, linear_kernel, polynomial_kernel, predict_side,
    rbf_kernel, soft_margin_objective, train_linear_svm, transform,
)


class SupportVectorMachineTests(unittest.TestCase):
    def test_decision_boundary(self) -> None:
        self.assertEqual(decision_score([2.0, -1.0], 0.5, [3.0, 4.0]), 2.5)
        self.assertEqual(predict_side([1.0], 0.0, [0.0]), 1)
        with self.assertRaises(ValueError):
            decision_score([], 0.0, [])

    def test_margins_and_support_vectors(self) -> None:
        self.assertAlmostEqual(geometric_margin([3.0, 4.0], 0.0, [1.0, 0.0], 1), 0.6)
        X = [[1.0, 0.0], [-1.0, 0.0], [3.0, 0.0]]
        self.assertEqual(find_support_vectors([1.0, 0.0], 0.0, X, [1, -1, 1]), [0, 1])

    def test_soft_margin(self) -> None:
        self.assertEqual(hinge_loss(1, 2.0), 0.0)
        self.assertAlmostEqual(soft_margin_objective([1.0], 0.0, [[2.0], [-0.5]], [1, -1], 2.0), 1.5)

    def test_standardizer(self) -> None:
        means, scales = fit_standardizer([[1.0, 7.0], [3.0, 7.0]])
        self.assertEqual(means, [2.0, 7.0])
        self.assertEqual(scales, [1.0, 1.0])
        self.assertEqual(transform([[5.0, 7.0]], means, scales), [[3.0, 0.0]])

    def test_deterministic_training(self) -> None:
        X, y = [[-2.0], [-1.0], [1.0], [2.0]], [-1, -1, 1, 1]
        first = train_linear_svm(X, y, epochs=10, seed=7)
        second = train_linear_svm(X, y, epochs=10, seed=7)
        self.assertEqual(first, second)
        w, b = first
        self.assertEqual([predict_side(w, b, row) for row in X], y)

    def test_kernels(self) -> None:
        self.assertEqual(linear_kernel([1.0, 2.0], [3.0, 4.0]), 11.0)
        self.assertEqual(polynomial_kernel([1.0], [2.0], degree=3), 27.0)
        self.assertAlmostEqual(rbf_kernel([0.0], [1.0], gamma=2.0), 0.1353352832366127)
        self.assertEqual(kernel_matrix([[1.0]], [[2.0], [3.0]], linear_kernel), [[2.0, 3.0]])


if __name__ == "__main__":
    unittest.main()
