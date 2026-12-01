# 🎨 Styling Configuration

## Tailwind CSS 4, Glassmorphism Utilities, HSL Theme Tokens, and Responsive Layouts

**Document ID:** `DOC-15`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Frontend Engineering Master Reference  
**Maintained By:** Frontend Architecture & UI Engineering Team  

---

## 📋 Purpose

This document provides the complete CSS styling architecture for GridFlowX, detailing Tailwind CSS 4 configuration (`@tailwindcss/postcss`), CSS variable-based HSL design tokens, custom glassmorphic utility classes, dark/light theme switching with `next-themes`, and responsive layout patterns.

---

## ⚙️ Tailwind CSS 4 Configuration & Setup

In Tailwind CSS 4, the build pipeline is configured directly via PostCSS and CSS theme rules:

### `frontend/postcss.config.mjs`
```javascript
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

### `frontend/app/globals.css` (Design Tokens & HSL Variables)

```css
@import "tailwindcss";

@layer base {
  :root {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;

    --card: 222.2 84% 6.5%;
    --card-foreground: 210 40% 98%;

    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;

    --primary: 188 95% 43%;        /* Bus Cyan #06B6D4 */
    --primary-foreground: 222.2 47.4% 11.2%;

    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;

    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;

    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;

    --destructive: 0 84% 60%;      /* Grid Crimson #EF4444 */
    --destructive-foreground: 210 40% 98%;

    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 188 95% 43%;

    --radius: 0.75rem;

    /* Custom Microgrid Domain Tokens */
    --color-solar: 45 93% 56%;     /* Irradiance Amber #FBBF24 */
    --color-battery: 160 84% 39%;  /* State Green #10B981 */
    --color-grid: 0 84% 60%;       /* Utility Crimson #EF4444 */
    --color-bus: 188 95% 43%;      /* Bus Cyan #06B6D4 */
  }

  .light {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
  }
}
```

---

## 🔮 Custom Glassmorphic Utilities

To achieve the signature control room aesthetic, reusable glassmorphic utilities are defined:

```css
@utility glass-panel {
  background-color: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

@utility glass-panel-hover {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  &:hover {
    background-color: rgba(15, 23, 42, 0.85);
    border-color: rgba(6, 182, 212, 0.4);
    box-shadow: 0 8px 32px 0 rgba(6, 182, 212, 0.2);
  }
}

@utility glow-solar {
  box-shadow: 0 0 20px rgba(251, 191, 36, 0.35);
}

@utility glow-battery {
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.35);
}

@utility glow-grid {
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.35);
}
```

---

## 🎬 Keyframe Animations

```css
@keyframes flowDash {
  to {
    stroke-dashoffset: -16;
  }
}

@keyframes pulseGlow {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(6, 182, 212, 0.4);
  }
  50% {
    box-shadow: 0 0 24px 6px rgba(6, 182, 212, 0.2);
  }
}
```
