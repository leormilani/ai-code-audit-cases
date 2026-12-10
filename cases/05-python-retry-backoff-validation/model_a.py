import time


def retry_a(fn, max_retries=3, base_delay=0.1, max_delay=1.0):
    attempt = 0
    while True:
        try:
            return fn()
        except Exception:
            if attempt >= max_retries:
                raise
            delay = base_delay * (2 ** attempt)
            time.sleep(delay)
            attempt += 1