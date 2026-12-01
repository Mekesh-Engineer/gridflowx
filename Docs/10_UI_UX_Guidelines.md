# 🎨 UI/UX Design Guidelines

## Design System, Color Palette, Typography, Accessibility, Micro-Animations, and 3D Digital Twin

**Document ID:** `DOC-13`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** UI/UX Design Document · Frontend Engineering Master Reference  
**Maintained By:** UI/UX Architecture & Frontend Engineering Team  

---

## 📋 Purpose

This document defines the visual design language, design system tokens, color palettes, typography, responsive layout strategy, accessibility standards, micro-animation specifications, and 3D Digital Twin rendering patterns for the GridFlowX web application.

## 🎯 Scope

- Design vision and glassmorphic theme philosophy
- Color palette specifications (power stages, alerts, canvas surfaces, semantic tokens)
- Typography guidelines (Google Fonts: Outfit, Inter, JetBrains Mono / Fira Code)
- Accessibility compliance (WCAG 2.1 AA, high-contrast modes, screen readers)
- Micro-animations and interaction design (Framer Motion 12, GSAP, CSS keyframes)
- Component design patterns (shadcn/ui, Radix UI primitives, Sonner toasts, Recharts)
- 3D Digital Twin scene architecture (`@react-three/fiber`, `@react-three/drei`)
- Responsive layout breakpoints for desktop control rooms, tablets, and mobile field units

---

## 🎨 Design Vision

GridFlowX uses a **sleek glassmorphic dark-mode theme** designed for microgrid control room aesthetics — maximizing data density while maintaining visual hierarchy and readability.

```
┌─────────────────────────────────────────────────────────────┐
│ ✦ 3D Digital Twin Canvas (Three.js WebGL / R3F)             │
├─────────────────────────────────────────────────────────────┤
│ ✦ Glass Panel Layer (Backdrop blur: 12px, border: white/10%)│
├─────────────────────────────────────────────────────────────┤
│ ✦ Dark Canvas Layer (Base: Slate-950, Card: Slate-900)      │
├─────────────────────────────────────────────────────────────┤
│ ✦ Glow Layer (Irradiance/Battery glows — cyan/amber rings)  │
└─────────────────────────────────────────────────────────────┘
```

### Design Principles

| Principle | Application |
| :--- | :--- |
| **Data Density** | Control room operators need multiple live telemetry points visible simultaneously without clutter. |
| **Visual Hierarchy** | Critical alerts and power balance KPIs are visually prominent; historical data recedes into cards. |
| **Contextual Color** | Colors carry physical meaning (Solar = Amber, Battery = Green, Grid = Crimson, DC Bus = Cyan). |
| **Glassmorphic Depth** | Layered translucent panels (`backdrop-blur-md bg-slate-900/65`) create visual depth. |
| **Responsive Motion** | Fluid animations (Framer Motion) provide continuous interaction feedback without causing DOM thrashing. |

---

## 📊 Color Palette

### 1. Power Stage Colors

| Source / State | Name | Hex | HSL / Tailwind | Application |
| :--- | :--- | :--- | :--- | :--- |
| ☀️ **Solar PV** | Irradiance Amber | `#FBBF24` | `hsl(45 93% 56%)` / `amber-400` | Solar paths, generation meters, charge indicators |
| 🔌 **Grid Fallback** | Utility Crimson | `#EF4444` | `hsl(0 84% 60%)` / `red-500` | Grid tie lines, bypass paths, peak tariff alerts |
| 🔋 **Battery Storage** | State Green | `#10B981` | `hsl(160 84% 39%)` / `emerald-500` | SoC level bars, charge pathways, health indices |
| ⚡ **DC Bus** | Bus Cyan | `#06B6D4` | `hsl(188 95% 43%)` / `cyan-500` | Main bus lines, voltage readouts, accent glows |

### 2. Alert & Diagnostic Colors

| State | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| ✅ **Normal** | Emerald | `#059669` | Safe operation indicators |
| ⚠️ **Warning** | Sun Amber | `#D97706` | Temp > 70°C, SoC < 40% |
| 🚨 **Critical** | Flame Red | `#DC2626` | Hardware failsafe trips, SoC < 10% |
| ℹ️ **Info** | Sky Blue | `#0EA5E9` | Notifications, tooltips, Copilot chat cards |

### 3. Canvas & Surface Colors

| Element | Hex | Opacity | Usage |
| :--- | :--- | :--- | :--- |
| Canvas Background | `#020617` | 100% | Page background (Slate-950) |
| Card Base | `#0f172a` | 100% | Card backgrounds (Slate-900) |
| Glass Panel | `#0f172a` | 65% | Glassmorphic overlays with `backdrop-blur-md` |
| Glass Panel Hover | `#0f172a` | 80% | Interactive panel hover state |
| Border Default | `#1e293b` | 100% | Card borders (Slate-800) |

---

## 🔤 Typography Guidelines

- **Display & Headings:** `Outfit`, sans-serif (700 Bold / 600 SemiBold) for high-impact KPI figures and section headers.
- **Body Text:** `Inter`, sans-serif (400 Regular / 500 Medium) for dashboard labels, tables, and conversational responses.
- **Monospace & Telemetry:** `JetBrains Mono` / `Fira Code` for numerical sensor values, terminal logs, and IP/MAC addresses.

---

## 🧊 3D Digital Twin Visualizer (`frontend/3d/`)

Built with `@react-three/fiber` and `@react-three/drei`:
- **Microgrid Hardware Nodes:** 3D meshes representing Solar PV array, LiFePO4 battery rack, central inverter, and load distribution panels.
- **Dynamic Energy Particles:** Particle streams animated along spline curves showing real-time power flow direction and wattage magnitude.
- **Interactive Orbit Controls:** Pan, zoom, and click to inspect individual breaker states in 3D.
