FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY app ./app

EXPOSE 8000

# Tablice, planeti i leveli stvaraju se sami pri pokretanju (app/db/init_db.py).
CMD ["fastapi", "run", "app/main.py", "--host", "0.0.0.0", "--port", "8000"]
