# 🚨 Incident Playbooks

## Runbooks for Common Incidents, Recovery Procedures, and Escalation Protocols

**Document ID:** `DOC-22`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Operations Reference · SRE Runbook Master Library  
**Maintained By:** Site Reliability Engineering & Operations Safety Team  

---

## 📋 Purpose

This document provides step-by-step incident response runbooks for common GridFlowX operational incidents across the FastAPI backend, Ollama Cloud AI subsystem, Supabase data platform, and ESP32 edge hardware.

---

## 📕 Playbook 1: FastAPI Backend Service Down

### Symptoms
- Dashboard displays "WebSocket Disconnected" alert.
- REST API requests return 502/504 Bad Gateway or connection refused.
- Prometheus alert `ServiceDown (fastapi-backend)` fires.

### Diagnosis Steps
```bash
# 1. Check if backend process is listening on port 8000
curl -f http://localhost:8000/health

# 2. Check Uvicorn process logs
docker logs --tail=100 gridflowx-backend

# 3. If running locally via runner, check terminal output from dev-all.mjs
```

### Recovery
```bash
# Option A: Restart backend daemon
py -m uvicorn main:app --app-dir backend --reload --port 8000

# Option B: Rebuild and restart container
docker compose restart fastapi-backend
```

---

## 📕 Playbook 2: Ollama Cloud AI Runtime Timeout / Offline

### Symptoms
- AI Copilot responses fallback to rule-based explanations.
- Anomaly detection or forecasting queries log `AI_INFERENCE_TIMEOUT`.
- Optimization dispatch pauses and reverts to deterministic FreeRTOS schedule.

### Diagnosis Steps
```bash
# 1. Query the AI health endpoint
curl http://localhost:8000/api/ai/health

# 2. Verify Ollama Cloud API key and endpoint status
curl https://cloud.ollama.ai/v1/models -H "Authorization: Bearer $OLLAMA_CLOUD_API_KEY"

# 3. Check local Ollama fallback engine status
curl http://127.0.0.1:11434/api/tags
```

### Recovery
1. If cloud connection is down, the system automatically activates the local Ollama daemon (`qwen2.5:3b`).
2. To start local Ollama manually: `ollama serve`.
3. If both AI layers are unreachable, verify that the deterministic rule engine continues managing the microgrid safely.

---

## 📕 Playbook 3: WebSocket Connection Loss (Edge ↔ Backend)

### Symptoms
- Telemetry data stops updating on dashboard charts (stale data warning).
- ESP32 16x2 LCD display displays `CONN_LOST`.

### Diagnosis Steps
1. Verify if the FastAPI backend is accepting connections on `/ws/telemetry`.
2. Check network signal strength (RSSI) on the ESP32 Wi-Fi interface.
3. Validate that `DEVICE_WS_TOKEN` matches in both `.env` and edge firmware.

### Recovery
1. Reset the ESP32 edge controller via the hardware `EN` button.
2. If Wi-Fi credentials changed, update the configuration over the serial monitor.

---

## 📕 Playbook 4: Emergency Hardware Failsafe Lockout

### Symptoms
- All non-critical contactors are de-energized.
- Dashboard displays a full-screen red emergency lockout banner (`LATCHED_FAULT`).
- `public.audit_logs` records an `EMERGENCY_SHUTDOWN` event.

### Diagnosis Steps
1. Identify the trip trigger from `/api/v1/alerts` (e.g., heatsink overtemperature $> 85^\circ\text{C}$ or bus overcurrent $> 20\text{A}$).
2. Perform physical inspection of the microgrid enclosure, wiring, and thermal heatsink.

### Recovery Procedure
1. Verify that the physical fault condition has been completely cleared.
2. An authorized **Administrator** or **Supervisor** must submit an authenticated recovery command:
   ```bash
   curl -X POST http://localhost:8000/api/v1/relays/recovery \
     -H "Authorization: Bearer <ADMIN_JWT_TOKEN>" \
     -H "Content-Type: application/json" \
     -d '{"adminConfirmation": true, "reason": "Physical thermal inspection verified normal"}'
   ```
3. The ESP32 Core 0 latch will reset, restoring standard autonomous power routing.
