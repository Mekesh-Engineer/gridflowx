# 🔌 Hardware Specification

## ESP32 Pins, Sensor Interfaces, 8-Channel Relay Matrix, ATmega2560 Interconnect, and I2C LCD Display

**Document ID:** `DOC-HARDWARE`  
**Version:** 3.2.0 (Production Release)  
**Last Updated:** October 2026  
**Classification:** Hardware Engineering Document · Electrical Reference  
**Maintained By:** Embedded Systems & Power Electronics Team  
**Related Specs:** [06_System_Architecture.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/06_System_Architecture.md) · [08_Hardware_System_Documentation.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/08_Hardware_System_Documentation.md) · [25_API_Contract.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/25_API_Contract.md)

---

## 📋 Purpose & System Overview

This document defines the physical pin assignments, electrical sensor configurations, optocoupled relay matrix channels, I2C diagnostic LCD interface, and inter-MCU communication specifications for the **GridFlowX Dual-MCU Edge Architecture** comprising:
1. **Espressif ESP32-WROOM-32E (240MHz Dual-Core IoT & Analytics Master)**
2. **Microchip ATmega2560 (16MHz Hard Real-Time Actuation & ADC Subsystem)**

---

## 🧠 Microcontroller: ESP32-WROOM-32E Subsystem Allocations

```
                       +-------------------------------------------------------------+
                       |              ESP32-WROOM-32E Dual-Core FreeRTOS             |
                       +-------------------------------------------------------------+
                                                      |
                      +-------------------------------+-------------------------------+
                      |                                                               |
                      v                                                               v
      [ Core 0: Hard Real-Time Safety Core ]                        [ Core 1: IoT & Comms Gateway ]
      - 100Hz Deterministic Cycle (10ms)                            - 1Hz WSS Ingestion to FastAPI
      - Direct Fast ADC Sampling & Overcurrent Watchdog              - Supabase Realtime Synchronization
      - Hardware Failsafe Tripping (<10ms cutoff)                   - I2C LCD Display Manager (PCF8574)
      - UART Inter-MCU Ring Buffer Ingestion                        - HC-05 Bluetooth Diagnostic Console
```

### Complete ESP32 Pin Assignment Matrix

| GPIO | Pin Name | Peripheral Interface | Direction | Signal Function & Electrical Details |
| :--- | :--- | :--- | :---: | :--- |
| **GPIO 34** | `ADC1_CH6` | Voltage Divider (Solar) | Input | Solar Panel Voltage (0–25V attenuated to 0–3.3V via 6.8:1 divider) |
| **GPIO 35** | `ADC1_CH7` | ACS712-05B Current (Solar)| Input | Solar Infeed Current (±5A DC range, 185mV/A sensitivity, 1.65V zero-point) |
| **GPIO 36** | `ADC1_CH0` | Voltage Divider (Battery)| Input | Battery Bank Voltage (0–18V attenuated to 0–3.3V via 4.5:1 divider) |
| **GPIO 33** | `ADC1_CH5` | ACS712-05B Current (Batt) | Input | Battery Charge/Discharge Current (±5A DC range, 185mV/A sensitivity) |
| **GPIO 39** | `ADC1_CH3` | AC Mains Optocoupler | Input | Grid AC Presence Detector (PC817 Optocoupler: HIGH=Grid OK, LOW=Blackout) |
| **GPIO 4**  | `1-Wire`   | DS18B20 Temp Probes | Bidirectional| Inverter Heatsink & Battery Pack Temperature ($4.7\text{k}\Omega$ pull-up) |
| **GPIO 21** | `I2C_SDA`  | LCD / RTC I2C Bus | Bidirectional| Shared I2C Data Line (Address `0x27` for PCF8574 LCD) |
| **GPIO 22** | `I2C_SCL`  | LCD / RTC I2C Bus | Output | Shared I2C Clock Line (400kHz Fast Mode) |
| **GPIO 25** | Digital    | Relay Channel 1 (Solar) | Output | Relays DC Solar Infeed path onto main DC bus |
| **GPIO 26** | Digital    | Relay Channel 2 (Grid)  | Output | Relays rectified Grid AC fallback line onto main bus |
| **GPIO 27** | Digital    | Relay Channel 3 (Battery)| Output | Relays Battery Charging / Discharging circuit |
| **GPIO 14** | Digital    | Relay Channel 4 (Tier 1)| Output | Critical Mission Loads (Medical, Comms, MCU — NEVER SHED) |
| **GPIO 12** | Digital    | Relay Channel 5 (Tier 2)| Output | High-Priority Essential Loads (Shed when SoC < 40%) |
| **GPIO 13** | Digital    | Relay Channel 6 (Tier 3)| Output | Medium-Priority Auxiliary Loads (Shed when SoC < 30%) |
| **GPIO 15** | Digital    | Relay Channel 7 (Tier 4)| Output | Low-Priority Flexible Loads (Shed when SoC < 25%) |
| **GPIO 2**  | Digital    | Relay Channel 8 (E-Stop)| Output | Normally Closed (NC) Master Failsafe De-energizer |
| **GPIO 16** | `UART2_RX` | Level Shifter LV1 | Input | Serial RX from ATmega2560 TX1 (115200 baud) |
| **GPIO 17** | `UART2_TX` | Level Shifter LV2 | Output | Serial TX to ATmega2560 RX1 (115200 baud) |

---

## 📡 Sensor Signal Conditioning & Calibration Math

### 1. Analog Electrical Transducers
1. **Solar Voltage Divider:**
   $$V_{\text{solar}} = V_{\text{ADC}} \times \left( \frac{R_1 + R_2}{R_2} \right) = V_{\text{ADC}} \times \left( \frac{56\text{k}\Omega + 10\text{k}\Omega}{10\text{k}\Omega} \right) = V_{\text{ADC}} \times 6.60$$
2. **Battery Voltage Divider:**
   $$V_{\text{batt}} = V_{\text{ADC}} \times \left( \frac{47\text{k}\Omega + 10\text{k}\Omega}{10\text{k}\Omega} \right) = V_{\text{ADC}} \times 5.70$$
3. **ACS712 Hall-Effect Current Measurement:**
   $$I = \frac{V_{\text{ADC}} - 1.650\text{V}}{0.185\text{V/A}}$$
4. **Grid AC Presence Detection:**
   - Evaluated via full-wave rectified transformer secondary passed through PC817 optoisolator.
   - Frequency ($50\text{Hz} / 60\text{Hz}$) measured via hardware timer input capture on GPIO 39.

### 2. DS18B20 Digital 1-Wire Temperature Probes
- Waterproof stainless steel probes mounted to inverter MOSFET heatsink and LiFePO4 battery pack.
- 10-bit conversion resolution ($0.25^\circ\text{C}$ granularity, $187.5\text{ms}$ conversion cycle).
- Software warning threshold at $70.0^\circ\text{C}$; hardware shutdown latch at $85.0^\circ\text{C}$.

---

## 🔀 8-Channel Optocoupled Relay Matrix

All 8 relay channels use SPDT contacts ($10\text{A} @ 250\text{V AC} / 30\text{V DC}$) driven via ULN2803A Darlington sink arrays with integrated flyback clamp diodes and EL817 optocouplers providing $2.5\text{kV}$ galvanic isolation:

```
[ ESP32 GPIO (3.3V) ] ---> [ EL817 Optocoupler ] ---> [ ULN2803A Sink ] ---> [ 12V Relay Coil ]
```

### Relay Allocations & Failsafe Behavior

| Channel | Identifier | Pin | Default (No Power) | Active (Energized) | Shedding Rule / Priority |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **RL1** | `RELAY_SOLAR` | GPIO 25 | OPEN | CLOSED | Primary source during daylight ($V_{\text{pv}} \ge 14.0\text{V}$) |
| **RL2** | `RELAY_GRID` | GPIO 26 | OPEN | CLOSED | Tertiary fallback when Solar & Battery depleted |
| **RL3** | `RELAY_BATTERY` | GPIO 27 | OPEN | CLOSED | Buffer storage active during solar deficit ($V_{\text{batt}} \ge 11.5\text{V}$) |
| **RL4** | `RELAY_TIER1` | GPIO 14 | CLOSED (NC) | CLOSED | **Tier 1 (Critical):** NEVER SHED under any circumstance |
| **RL5** | `RELAY_TIER2` | GPIO 12 | CLOSED (NC) | CLOSED | **Tier 2 (Essential):** Shed if Battery SoC < 40% |
| **RL6** | `RELAY_TIER3` | GPIO 13 | OPEN (NO) | CLOSED | **Tier 3 (Auxiliary):** Shed if Battery SoC < 30% |
| **RL7** | `RELAY_TIER4` | GPIO 15 | OPEN (NO) | CLOSED | **Tier 4 (Flexible):** Shed if Battery SoC < 25% |
| **RL8** | `RELAY_ESTOP` | GPIO 2 | CLOSED (NC) | OPEN | **Master E-Stop:** Opens all contactors in $<10\text{ms}$ upon fault |

---

## 📺 16x2 Character LCD Display (I2C PCF8574 Backpack)

### Electrical & Operational Specifications
- **I2C Address:** `0x27` (A0/A1/A2 pulled HIGH)
- **Logic Voltage:** $+5.0\text{V DC}$ (VCC pin fed from regulated buck converter)
- **Clock Frequency:** $400\text{kHz}$ Fast Mode I2C
- **Screen Refresh Rate:** $1\text{Hz}$ continuous cycle on Core 1

### Telemetry Display Layouts
```
Screen 1 (Main Dashboard):
+----------------+
|S: 320W  B: 88% |
|L:  75W [G: ON] |
+----------------+

Screen 2 (Voltages & Temps):
+----------------+
|PV:18.2V BT:12.8|
|T_HS:42C T_AM:26|
+----------------+

Failsafe / Lockout Alarm:
+----------------+
|* SYSTEM FAULT *|
|THERMAL CUTOFF  |
+----------------+
```

---

## 🗺️ Cross-Reference Links

| Document | Relevance |
|:---|:---|
| [06_System_Architecture.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/06_System_Architecture.md) | Full-stack data flow and Core 0/1 concurrency model |
| [08_Hardware_System_Documentation.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/08_Hardware_System_Documentation.md) | Proteus 9 circuit simulation, ATmega2560 schematics & BOM |
| [25_API_Contract.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/25_API_Contract.md) | WebSocket telemetry payload definitions |
| [31_Incident_Playbooks.md](file:///e:/Projects/Full%20Stack%20Project/2026/gridflowx/gridflowx-app1/docs/31_Incident_Playbooks.md) | Hardware latch reset and E-Stop recovery runbooks |
