# OHMX Technical Filter Registry Draft

## 1. Overview
This document defines the standard set of technical filters required for each primary engineering branch of the catalog. These filters should be derived from normalized attributes.

## 2. Core Filter Map

### Wiring Accessories (Sockets & Switches)
- **Brand**: (e.g., Legrand, ABB)
- **Series**: (e.g., Valena, Celiane)
- **Mechanism Type**: (Socket, Switch, Dimmer, USB, RJ45)
- **Color**: (White, Ivory, Graphite, etc.)
- **Mounting Type**: (Flush-mount, Surface-mount)
- **IP Rating**: (IP20, IP44, IP55)
- **Frame/Module Count**: (1-gang, 2-gang, etc.)

### Enclosures (Shields / Cabinets / Boxes)
- **Mounting Type**: (Surface, Flush, Floor-standing)
- **Material**: (Plastic, Metal)
- **Module Count**: (numeric capacity)
- **IP Rating**: (IP30, IP40, IP65)
- **Door Type**: (Transparent, Solid, No door)
- **Row Count**: (1, 2, 3, 4, etc.)

### Circuit Breakers & Protection
- **Rated Current (A)**: (6A, 10A, 16A, ..., 630A)
- **Number of Poles**: (1P, 1P+N, 2P, 3P, 3P+N, 4P)
- **Tripping Characteristic**: (B, C, D)
- **Breaking Capacity (kA)**: (4.5kA, 6kA, 10kA, etc.)
- **Device Type**: (MCB, RCCB, RCBO, Switch-disconnector)

### RCD / VDT (Residual Current Devices)
- **Type**: (AC, A, F, B)
- **Leakage Current (mA)**: (10mA, 30mA, 100mA, 300mA)
- **Rated Current (A)**: (16A, 25A, 40A, 63A)
- **Number of Poles**: (2P, 4P)

### Cable Management (Channels & Mini-channels)
- **Size (Width x Height)**: (e.g., 20x10, 40x16)
- **Color**: (White, Grey, Brown)
- **Material**: (PVC, Halogen-free)
- **Installation Type**: (Wall, Ceiling, Floor)

## 3. Registry JSON structure
The registry is also available in `OHMX_TECHNICAL_FILTER_REGISTRY_DRAFT.json` for programmatic consumption.
