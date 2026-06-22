# 1. Base Image: Use a lightweight version of Python 3.11
FROM python:3.11-slim

# 2. Set the working directory inside the container
WORKDIR /app

# 3. Copy requirements first (highly optimized for layer caching)
COPY requirements.txt .

# 4. Install dependencies inside the container
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copy the actual backend application folder
COPY app/ /app/app/

# 6. Expose the port FastAPI runs on
EXPOSE 8000

# 7. Set Python path environment variable
ENV PYTHONPATH=/app

# 8. Security Best Practice: Run as a non-root system user
RUN useradd -u 1001 appuser && chown -R appuser:appuser /app 
USER appuser

# 9. Startup command: launch uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]