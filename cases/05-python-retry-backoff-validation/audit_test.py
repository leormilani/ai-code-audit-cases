import random
import unittest

from model_a import retry_a
from model_b import retry_b


class AuditRetryTests(unittest.TestCase):
    def test_model_b_succeeds_after_transient_failures(self):
        attempts = {"count": 0}
        slept = []

        def flaky():
            attempts["count"] += 1
            if attempts["count"] < 3:
                raise TimeoutError("temporary timeout")
            return "ok"

        result = retry_b(
            flaky,
            max_retries=3,
            base_delay=0.5,
            max_delay=1.0,
            retryable_exceptions=(TimeoutError,),
            sleep_fn=slept.append,
        )

        self.assertEqual(result, "ok")
        self.assertEqual(attempts["count"], 3)
        self.assertEqual(slept, [0.5, 1.0])

    def test_model_b_does_not_retry_non_retryable_exceptions(self):
        attempts = {"count": 0}
        slept = []

        def bad_payload():
            attempts["count"] += 1
            raise ValueError("invalid payload")

        with self.assertRaises(ValueError):
            retry_b(
                bad_payload,
                max_retries=3,
                base_delay=0.2,
                max_delay=1.0,
                non_retryable_exceptions=(ValueError,),
                sleep_fn=slept.append,
            )

        self.assertEqual(attempts["count"], 1)
        self.assertEqual(slept, [])

    def test_model_b_validates_invalid_parameters(self):
        with self.assertRaises(ValueError):
            retry_b(lambda: 1, max_retries=-1)

        with self.assertRaises(ValueError):
            retry_b(lambda: 1, base_delay=-0.1)

        with self.assertRaises(ValueError):
            retry_b(lambda: 1, base_delay=2.0, max_delay=1.0)

    def test_model_b_respects_max_delay_with_jitter(self):
        slept = []
        rng = random.Random(42)

        def always_fail():
            raise ConnectionError("down")

        with self.assertRaises(ConnectionError):
            retry_b(
                always_fail,
                max_retries=4,
                base_delay=1.0,
                max_delay=1.5,
                jitter=0.2,
                retryable_exceptions=(ConnectionError,),
                sleep_fn=slept.append,
                rng=rng,
            )

        self.assertEqual(len(slept), 4)
        for delay in slept:
            self.assertGreaterEqual(delay, 0.0)
            self.assertLessEqual(delay, 1.5)

    def test_model_a_exposes_missing_validation_and_non_retryable_flaws(self):
        slept_a = []
        original_sleep = __import__("time").sleep
        __import__("time").sleep = slept_a.append
        try:
            with self.assertRaises(ValueError):
                retry_a(lambda: (_ for _ in ()).throw(ValueError("bad input")), max_retries=2, base_delay=0.1)
            self.assertGreater(len(slept_a), 0)
        finally:
            __import__("time").sleep = original_sleep


if __name__ == "__main__":
    unittest.main()