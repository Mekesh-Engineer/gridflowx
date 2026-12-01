# 📦 State Management

## Zustand 5 Stores, WebSocket Telemetry Bindings, TanStack Query v5, and Server State

**Document ID:** `DOC-14`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Software Design Document (SDD) · Frontend Engineering Master Reference  
**Maintained By:** Frontend Architecture & Systems Engineering Team  

---

## 📋 Purpose

This document specifies the global client and server state management architecture for the GridFlowX Next.js 15 web application, detailing Zustand 5 store implementations, real-time WebSocket telemetry bindings, agent state handling, and TanStack Query v5 caching strategies.

---

## 🏗️ Client State Architecture

```mermaid
flowchart TD
    subgraph STORES ["📦 Zustand 5 Global Stores (frontend/store/)"]
        AUTH["🔑 authStore\n• User Profile & Session\n• Supabase Access Token\n• RBAC Role Claims"]
        TELEM["📡 systemStore\n• 1Hz Telemetry Values\n• Connected Device Status\n• Relay States & Overrides"]
        ENERGY["⚡ energyStore\n• Solar & Load Forecasts\n• Battery SoH Analytics\n• Optimization Parameters"]
        ALERTS["🚨 alertStore\n• Active Alarms Feed\n• Unread Count Badge\n• Acknowledged States"]
    end

    subgraph SOURCES ["📡 Data Sources"]
        WS["WebSocket (/ws/client)\n(1Hz Telemetry Broadcast)"]
        REST["FastAPI REST Endpoints\n(On-Demand Actions)"]
        SB_RT["Supabase Realtime\n(PostgreSQL WAL Channel)"]
        LOCAL["Browser Cookies / Local Storage\n(Theme & Session Tokens)"]
    end

    subgraph CONSUMERS ["💻 Next.js 15 UI Components"]
        DASH["Dashboard Overview"]
        TWIN["3D Digital Twin Scene"]
        SANKEY["Live Power Flow Visualizer"]
        COPILOT["Agentic AI Copilot Chat"]
        SETTINGS["Admin Configuration Forms"]
    end

    WS -->|"1Hz Telemetry Frame"| TELEM
    SB_RT -->|"Realtime Database Changes"| ALERTS
    REST -->|"REST Actions & Overrides"| TELEM & ENERGY
    LOCAL -->|"Session Hydration"| AUTH

    TELEM --> DASH & TWIN & SANKEY
    ENERGY --> DASH & COPILOT
    ALERTS --> DASH & COPILOT
    AUTH --> DASH & SETTINGS
```

---

## 💻 Zustand 5 Store Implementations

### 1. Authentication Store (`frontend/store/authStore.ts`)

Manages user profile, role claims, and Supabase Auth session synchronization:

```typescript
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { UserRole, UserProfile } from '@/types';

interface AuthState {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: UserProfile | null) => void;
  setRole: (role: UserRole) => void;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: 'user',
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ 
    user, 
    role: user?.role || 'user', 
    isAuthenticated: !!user, 
    isLoading: false 
  }),
  setRole: (role) => set({ role }),
  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, role: 'user', isAuthenticated: false, isLoading: false });
  },
}));
```

### 2. System & Live Telemetry Store (`frontend/store/systemStore.ts`)

Receives 1Hz WebSocket telemetry frames, maintains rolling 60-second chart histories, and tracks relay states:

```typescript
import { create } from 'zustand';
import type { TelemetryFrame, RelayStates } from '@/types';

interface SystemState {
  latestTelemetry: TelemetryFrame | null;
  history: TelemetryFrame[];
  relayStates: RelayStates;
  isWsConnected: boolean;
  activeDeviceId: string;
  updateTelemetry: (frame: TelemetryFrame) => void;
  setWsConnected: (connected: boolean) => void;
  setRelayState: (index: number, state: boolean) => void;
}

export const useSystemStore = create<SystemState>((set) => ({
  latestTelemetry: null,
  history: [],
  relayStates: [true, true, false, true, false, true, false, true],
  isWsConnected: false,
  activeDeviceId: 'GFX-ESP32-MASTER-01',
  updateTelemetry: (frame) => set((state) => ({
    latestTelemetry: frame,
    history: [...state.history.slice(-59), frame],
    relayStates: frame.relayStates || state.relayStates
  })),
  setWsConnected: (connected) => set({ isWsConnected: connected }),
  setRelayState: (index, newState) => set((state) => {
    const updated = [...state.relayStates];
    updated[index] = newState;
    return { relayStates: updated as RelayStates };
  }),
}));
```

---

## 📡 WebSocket Lifecycle & Exponential Backoff

The client WebSocket connection manager (`frontend/lib/websocket.ts`) connects to `ws://localhost:8000/ws/client` with exponential backoff:

```typescript
class WebSocketClient {
  private socket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectDelay = 30000;

  public connect(url: string, token: string) {
    this.socket = new WebSocket(`${url}?token=${encodeURIComponent(token)}`);

    this.socket.onopen = () => {
      this.reconnectAttempts = 0;
      useSystemStore.getState().setWsConnected(true);
    };

    this.socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'telemetry') {
          useSystemStore.getState().updateTelemetry(payload.data);
        }
      } catch (e) {
        console.error('Failed to parse telemetry frame', e);
      }
    };

    this.socket.onclose = () => {
      useSystemStore.getState().setWsConnected(false);
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), this.maxReconnectDelay);
      this.reconnectAttempts++;
      setTimeout(() => this.connect(url, token), delay);
    };
  }
}
```

---

## ⚡ Server State Caching with TanStack Query v5

Server-side entities with infrequent updates (historical charts, device lists, audit logs, and support tickets) are managed via TanStack Query:
- **`staleTime: 60_000`:** Historical queries remain fresh for 1 minute.
- **`refetchOnWindowFocus: false`:** Prevents background refetches from disrupting active operator viewports.
- **Optimistic Mutations:** Relay overrides instantly update local state while dispatching the background REST POST to `/api/v1/relays/override`.
