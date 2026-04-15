"""User list API endpoint with pagination."""

import math

# Simulated database of users
_USERS = [{"id": i, "name": f"User {i}"} for i in range(1, 51)]  # 50 users


def get_users(page: int = 1, page_size: int = 10) -> dict:
    """Return a paginated slice of users.

    Args:
        page: 1-based page number.
        page_size: Number of users per page.

    Returns:
        dict with keys: page, page_size, total, total_pages, results
    """
    if page < 1:
        raise ValueError("page must be >= 1")
    if page_size < 1:
        raise ValueError("page_size must be >= 1")

    total = len(_USERS)
    total_pages = math.ceil(total / page_size)

    offset = (page - 1) * page_size
    results = _USERS[offset : offset + page_size]

    return {
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": total_pages,
        "results": results,
    }
