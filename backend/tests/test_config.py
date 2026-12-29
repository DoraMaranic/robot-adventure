from app.core.config import Settings


def test_supabase_url_gets_psycopg_driver():
    url = "postgresql://user:pass@host:5432/postgres"
    assert Settings(database_url=url).database_url.startswith("postgresql+psycopg://")
    assert (
        Settings(database_url="postgres://u:p@h/db").database_url == "postgresql+psycopg://u:p@h/db"
    )


def test_sqlite_url_unchanged():
    assert Settings(database_url="sqlite:///./x.db").database_url == "sqlite:///./x.db"
