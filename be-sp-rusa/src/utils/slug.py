import re


def normalize_slug(slug: str) -> str:
    """Slug yang diketik manual: rapikan spasi dan jadikan HURUF BESAR."""
    return re.sub(r"\s+", "-", slug.strip()).upper()


def make_slug(name: str) -> str:
    """Buat slug HURUF BESAR dari nama, contoh: 'Rusa Timor' -> 'RUSA-TIMOR'."""
    slug = re.sub(r"[^A-Za-z0-9]+", "-", name.strip()).strip("-")
    return slug.upper()
