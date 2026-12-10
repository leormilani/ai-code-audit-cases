import random
import time
from typing import Callable, Iterable, Tuple, Type, TypeVar

T = TypeVar("T")


def retry_b(
    fn: Callable[[], T],
    max_retries: int = 3,
    base_delay: float = 0.1,
    max_delay: float = 1.0,
    jitter: float = 0.0,
    retryable_exceptions: Tuple[Type[BaseException], ...] = (Exception,),
    non_retryable_exceptions: Tuple[Type[BaseException], ...] = (),
    sleep_fn: Callable[[float], None] = time.sleep,
    rng: random.Random | None = None,
) -> T:
    if not callable(fn):
        raise TypeError("fn must be callable")
    if isinstance(max_retries, bool) or not isinstance(max_retries, int) or max_retries < 0:
        raise ValueError("max_retries must be a non-negative integer")
    if base_delay < 0 or max_delay < 0:
        raise ValueError("base_delay and max_delay must be non-negative")
    if max_delay < base_delay:
        raise ValueError("max_delay must be greater than or equal to base_delay")
    if jitter < 0:
        raise ValueError("jitter must be non-negative")

    rand = rng if rng is not None else random.Random()
    non_retryable_tuple: Tuple[Type[BaseException], ...] = tuple(non_retryable_exceptions)
    retryable_tuple: Tuple[Type[BaseException], ...] = tuple(retryable_exceptions)

    for attempt in range(max_retries + 1):
        try:
            return fn()
        except BaseException as exc:
            if non_retryable_tuple and isinstance(exc, non_retryable_tuple):
                raise
            if not retryable_tuple or not isinstance(exc, retryable_tuple):
                raise
            if attempt >= max_retries:
                raise

            capped_delay = min(max_delay, base_delay * (2 ** attempt))
            if jitter > 0 and capped_delay > 0:
                offset = rand.uniform(-jitter, jitter) * capped_delay
                capped_delay = max(0.0, min(max_delay, capped_delay + offset))

            if capped_delay > 0:
                sleep_fn(capped_delay)

    raise RuntimeError("unreachable retry state")