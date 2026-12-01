# 🧪 Testing Strategies & Quality Assurance

## Unit Testing, Integration Testing, Multi-Agent Evaluation, and CI Pipelines

**Document ID:** `DOC-17`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Quality Assurance Document · Engineering Master Reference  
**Maintained By:** QA Engineering & Systems Validation Team  

---

## 📋 Purpose

This document outlines the testing methodology for GridFlowX, covering unit tests, integration tests, multi-agent evaluation suites, WebSocket stream validation, firmware mock tests, and continuous integration pipeline automation.

---

## 🏗️ Testing Architecture

```mermaid
flowchart TD
    subgraph UNIT ["🧪 Unit Tests"]
        PYTEST["pytest (FastAPI & Agentic AI)\n• Auth middleware & RBAC\n• Query router intent classification\n• Telemetry buffering & math"]
        NODE_TEST["Node.js Native Test Runner\n• Client utils & Zustand stores\n• Schema validation & formatting"]
    end

    subgraph INTEGRATION ["🔗 Integration Tests"]
        BACKEND_SUITE["test_backend_suite.py\n• REST endpoints CRUD\n• Relay override state machines"]
        AI_SUITE["test_ai_suite.py\n• LangGraph agent orchestration\n• Ollama Cloud client & fallbacks"]
        WS_TEST["test_ws.py\n• 1Hz Telemetry broadcast & reconnect"]
    end

    subgraph EVALUATION ["🧠 Agentic AI Evaluation"]
        EVAL_HARNESS["eval_harness.py\n• Tool selection accuracy (>98%)\n• Failsafe boundary compliance (100%)\n• Forecast MAE/MAPE benchmarking"]
    end

    UNIT --> INTEGRATION --> EVALUATION
```

---

## 💻 Test Execution Commands (`package.json`)

| Script Command | Target Scope | Execution Engine |
| :--- | :--- | :--- |
| `npm run test` | Unit and Integration suites | `node --test test/unit/*.test.mjs test/integration/*.test.mjs` |
| `npm run test:backend` | Backend REST API suite | `py test/test_backend_suite.py` |
| `npm run test:ai` | Multi-agent execution suite | `py test/test_ai_suite.py` |
| `npm run test:router` | AI query router intent tests | `py test/test_query_router.py` |
| `npm run test:ws` | WebSocket communication suite | `py test/test_ws.py` |
| `npm run test:all` | Comprehensive monorepo validation | Full test orchestrator running all Node and Python suites |
| `pytest` | Pytest discover suite | `pytest -ra -q --asyncio-mode=auto` |

---

## 🧪 Sample Integration Test (`test/test_backend_suite.py`)

```python
import pytest
import httpx
from backend.main import app

@pytest.mark.asyncio
async def test_telemetry_live_endpoint():
    async with httpx.AsyncClient(app=app, base_url="http://test") as client:
        res = await client.get("/api/v1/telemetry/live")
        assert res.status_code == 200
        data = res.json()
        assert "solarPowerW" in data
        assert "batterySoc" in data
        assert "relayStates" in data
        assert len(data["relayStates"]) == 8

@pytest.mark.asyncio
async def test_relay_override_failsafe():
    async with httpx.AsyncClient(app=app, base_url="http://test") as client:
        payload = {
            "deviceId": "GFX-ESP32-MASTER-01",
            "relayIndex": 0, # Tier 1 Critical Load
            "newState": False,
            "reason": "Unauthorized shedding test"
        }
        res = await client.post("/api/v1/relays/override", json=payload)
        # Tier 1 load is locked by failsafe envelope
        assert res.status_code in (400, 403, 422)
```
