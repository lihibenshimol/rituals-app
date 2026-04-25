# Design System & Technical Guidelines: "Flow" App

## 1. Aesthetic Vision
The app must follow a "Modern Soft-UI" (Neumorphism/Glassmorphism) aesthetic. It should feel airy, clinical yet warm, and extremely organized. 
- **Core Visuals:** Soft shadows, high-radius corners, and a "layered" feel where elements float over a clean background.
- **Vibe:** Minimalist, high-tech wellness, calm.

---

## 2. Typography
- **Primary Font:** 'Assistant' (Google Fonts).
- **Weights:** - Bold (700) for headers and data highlights.
  - Semi-Bold (600) for sub-headers and buttons.
  - Regular (400) for body text and labels.
- **Instruction:** Import 'Assistant' at the root level and set it as the default sans-serif font.

---

## 3. Color Palette (Clean & Balanced)
- **Base Background:** `#F9FAFB` (Ultra-light neutral gray/white).
- **Cards/Surface:** `#FFFFFF` (Pure white).
- **Accent Primary (Hormonal/Cycle):** `#E19999` (Soft dusty rose) – used for cycle tracking and period days.
- **Accent Secondary (Nutrition/Energy):** `#B8C5B0` (Muted Sage) – used for high-protein/clean eating highlights.
- **Text:** `#1F2937` (Dark Charcoal for readability).
- **Sub-text:** `#9CA3AF` (Light gray for secondary info).

---

## 4. UI Components Specification
- **Cards:** White background, `border-radius: 24px`, soft shadow: `box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04)`.
- **Buttons:** Large, rounded pill shapes (`border-radius: 9999px`).
- **Inputs:** Subtle light-gray borders (`#E5E7EB`) that turn primary color on focus.
- **Progress Bars:** Soft, thick bars with rounded ends to show calorie/protein intake.
