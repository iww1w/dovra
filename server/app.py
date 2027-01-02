import json
import os
import re
import secrets
from datetime import timedelta
from pathlib import Path
from threading import Lock

from flask import Flask, abort, request, send_from_directory, session
from PIL import Image, ImageOps, UnidentifiedImageError
from werkzeug.security import check_password_hash
from waitress import serve

ROOT = Path(__file__).resolve().parent
SITE = ROOT.parent / "site"
DATA = Path(os.environ.get("DOVRA_DATA", "/var/lib/dovra"))
UPLOADS = DATA / "uploads"
UPLOADS.mkdir(exist_ok=True, parents=True)
CAT = DATA / "catalog.json"
PASSWORD = (DATA / "password.hash").read_text().strip()
lock = Lock()
app = Flask(__name__, static_folder=None)
app.config.update(SECRET_KEY=secrets.token_bytes(32), SESSION_COOKIE_SECURE=True,
                  SESSION_COOKIE_SAMESITE="Strict", SESSION_COOKIE_NAME="__Host-dovra",
                  PERMANENT_SESSION_LIFETIME=timedelta(hours=4), MAX_CONTENT_LENGTH=12582912)
Image.MAX_IMAGE_PIXELS = 25000000


@app.before_request
def guard():
    if request.method == "POST":
        if request.headers.get("X-Dovra") != "editor":
            abort(403)
        if request.path != "/login" and not session.get("owner"):
            abort(401)


@app.after_request
def headers(response):
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Content-Security-Policy"] = ("default-src 'self'; frame-ancestors 'none'; "
                                                   "base-uri 'none'; form-action 'none'; object-src 'none'")
    if request.method == "GET" and request.path == "/catalog.json":
        response.headers["Access-Control-Allow-Origin"] = "https://iww1w.github.io"
    return response


@app.get("/admin/")
def admin():
    return send_from_directory(ROOT, "admin.html")


@app.get("/admin/<filename>")
def static_admin(filename):
    if filename not in ("admin.css", "admin.js"):
        abort(404)
    return send_from_directory(ROOT, filename)


@app.post("/login")
def login():
    password = request.json.get("password")
    if not isinstance(password, str) or len(password) > 256 or not check_password_hash(PASSWORD, password):
        abort(401)
    session.clear()
    session.permanent = True
    session["owner"] = True
    return {"ok": True}


@app.post("/logout")
def logout():
    session.clear()
    return {"ok": True}


def current():
    return json.loads((CAT if CAT.exists() else SITE / "catalog.json").read_bytes())


@app.get("/catalog.json")
def catalog():
    return current()


@app.get("/uploads/<filename>")
def photo(filename):
    if not re.fullmatch(r"[a-f0-9]{32}\.webp", filename):
        abort(404)
    return send_from_directory(UPLOADS, filename)


@app.post("/upload")
def upload():
    with lock:
        if sum(f.stat().st_size for f in UPLOADS.glob("*.webp")) > 500*1024**2:
            abort(507)
        try:
            with Image.open(request.files["image"].stream, formats=["JPEG", "PNG", "WEBP"]) as im:
                if im.width * im.height > Image.MAX_IMAGE_PIXELS:
                    abort(413)
                im.thumbnail((1800, 1800))
                photo = ImageOps.exif_transpose(im).convert("RGBA" if "A" in im.getbands() else "RGB")
                photo.info.clear()
                filename = secrets.token_hex(16) + ".webp"
                photo.save(UPLOADS / filename, quality=86)
        except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
            abort(400)
    return {"path": "/uploads/" + filename}


def valid_photo(path):
    if re.fullmatch(r"/uploads/[a-f0-9]{32}\.webp", path):
        return (UPLOADS / Path(path).name).is_file()
    return bool(re.fullmatch(r"assets/[\w-]+\.webp", path) and (SITE / path).is_file())


def validate(cats):
    if not isinstance(cats, list) or not 6 <= len(cats) <= 100:
        abort(400)
    for i, c in enumerate(cats):
        if not c["title"].strip() or not c["name"].strip() or not valid_photo(c["cover"]):
            abort(400)
        if c["type"] not in ("room", "in", "more") or not isinstance(c["items"], list):
            abort(400)
        for m in c["items"]:
            if not m["name"].strip() or m["kind"] not in ("classic", "example", "product"):
                abort(400)
            if not 1 <= len(m["photos"]) <= 8 or not all(map(valid_photo, m["photos"])):
                abort(400)
            if m["kind"] == "classic" and (i != 0 or len(m["photos"]) != 2):
                abort(400)
            if not isinstance(m["dimensions"], list) or not all(isinstance(d,str) for d in m["dimensions"]):
                abort(400)


@app.post("/publish")
def publish():
    if len(request.data) > 1024**2:
        abort(413)
    data = request.json
    try:
        validate(data["categories"])
    except (AttributeError, KeyError, TypeError):
        abort(400)
    with lock:
        previous = current()
        if data.get("revision") != previous["revision"]:
            abort(409)
        revision = previous["revision"] + 1
        target = CAT.with_suffix(".tmp")
        target.write_text(json.dumps(dict(revision=revision, categories=data["categories"]), ensure_ascii=False), encoding="utf8")
        (DATA / f"backup-{revision%20}.json").write_text(json.dumps(previous, ensure_ascii=False), encoding="utf8")
        target.replace(CAT)
    return {"revision": revision}


if __name__ == "__main__":
    serve(app, host="127.0.0.1", port=8551, threads=3, max_request_body_size=13000000)
