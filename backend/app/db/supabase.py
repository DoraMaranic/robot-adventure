from functools import lru_cache

from supabase import Client, create_client

from app.core.config import get_settings


@lru_cache
def get_supabase() -> Client:
    """Vraća Supabase klijent. Koristi se kao FastAPI dependency."""
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_key:
        raise RuntimeError("SUPABASE_URL i SUPABASE_KEY moraju biti postavljeni u .env datoteci.")
    return create_client(settings.supabase_url, settings.supabase_key)
