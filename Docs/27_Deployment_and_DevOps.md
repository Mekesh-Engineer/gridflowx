# 🚀 Deployment Strategy

## Docker Compose, Vercel Frontend, Supabase Cloud Platform, and CI/CD Pipelines

**Document ID:** `DOC-20`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** DevOps Engineering Document · Operations Master Reference  
**Maintained By:** DevOps Engineering & Platform Architecture Team  

---

## 📋 Purpose

This document defines the production deployment topology, container specifications, cloud infrastructure bindings, and automated GitHub Actions CI/CD pipelines for the GridFlowX platform.

---

## 🏗️ Production Deployment Architecture

```mermaid
flowchart TD
    subgraph CLOUD_SERVICES ["☁️ Managed Cloud Infrastructure"]
        VERCEL["▲ Vercel Edge Network\n(Next.js 15 Frontend · gridflowx.vercel.app)"]
        SUPABASE["⚡ Supabase Cloud\n(PostgreSQL 15+ · Auth · Storage · Realtime)"]
        OLLAMA_CLOUD["🧠 Ollama Cloud Gateway\n(Gemma 4 31B & GPT-OSS 120B)"]
    end

    subgraph BACKEND_NODE ["⚙️ Enterprise Backend Container (Port 8000)"]
        FASTAPI["FastAPI App (Uvicorn Async Engine)"]
        AGENTIC_AI["Agentic AI Orchestrator (LangGraph)"]
        FASTAPI <--> AGENTIC_AI
    end

    subgraph EDGE_NODE ["🔌 Physical Edge Hardware"]
        ESP32["ESP32 Microcontroller\n(Dual-Core FreeRTOS)"]
    end

    VERCEL <-->|HTTPS REST / WebSockets| FASTAPI
    VERCEL <-->|Auth & Realtime| SUPABASE
    FASTAPI <-->|SQL & Service Role| SUPABASE
    AGENTIC_AI <-->|v1 Cloud API| OLLAMA_CLOUD
    ESP32 <-->|WSS /ws/telemetry| FASTAPI
```

---

## 🐳 Docker Containerization

### 1. Unified Development Runner (`scripts/dev-all.mjs`)
Concurrently runs local Ollama engine check/serve, FastAPI backend on port 8000, and Next.js 15 dev server on port 3000 with colored logging and graceful signal traps.

```bash
node scripts/dev-all.mjs
```

### 2. Multi-Stage Dockerfile (`agentic-ai/Dockerfile`)

```dockerfile
FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## 🔄 CI/CD Pipeline (`.github/workflows/deploy.yml`)

```yaml
name: GridFlowX CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main, develop]

jobs:
  test-and-validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      
      - name: Install Frontend Dependencies
        run: npm ci --prefix frontend
        
      - name: Run Frontend Lint & Build
        run: |
          npm run lint --prefix frontend
          npm run build --prefix frontend
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}

      - name: Install Python Dependencies
        run: pip install -r requirements.txt

      - name: Run Backend & AI Test Suite
        run: |
          pytest -ra -q --asyncio-mode=auto
          python test/test_query_router.py
```
