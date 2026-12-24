"""Tiny in-memory fixed-window rate limiter for public write endpoints.

Per-process only — fine for a single-instance deployment. For multi-instance
setups swap this for Redis or a gateway-level limiter.
"""

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status

_buckets: dict[str, deque] = defaultdict(deque)


def rate_limit(request: Request, bucket: str, max_attempts: int, window_seconds: int = 300) -> None:
    ip = request.client.host if request.client else "unknown"
    key = f"{bucket}:{ip}"
    now = time.time()
    hits = _buckets[key]
    while hits and now - hits[0] > window_seconds:
        hits.popleft()
    if len(hits) >= max_attempts:
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "Too many requests. Please try again in a few minutes.",
        )
    hits.append(now)
