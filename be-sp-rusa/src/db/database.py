from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from config import settings

engine = create_engine(settings.DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try :
        yield db
    finally :
        db.close()

class Base(DeclarativeBase):
    pass



def ensure_deer_slug():
    """Tambah kolom deers.slug pada database lama (create_all tidak mengubah tabel
    yang sudah ada) lalu isi slug untuk data yang belum punya."""
    from src.utils.slug import make_slug

    if "deers" not in inspect(engine).get_table_names():
        return
    columns = [c["name"] for c in inspect(engine).get_columns("deers")]
    if "slug" not in columns:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE deers ADD COLUMN slug VARCHAR(255) NULL"))

    with engine.begin() as conn:
        rows = conn.execute(text("SELECT id, name FROM deers WHERE slug IS NULL OR slug = ''")).fetchall()
        for row in rows:
            conn.execute(
                text("UPDATE deers SET slug = :slug WHERE id = :id"),
                {"slug": make_slug(row.name), "id": row.id},
            )
