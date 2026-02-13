# BilimAlemi Design Concept 🎨

## Core Philosophy
**"Gentle Learning"**: The design prioritizes comfort, reducing cognitive load, and creating a safe, welcoming digital space for children with diverse needs.

## 1. Color Palette (Soft & Inclusive)
We use a **Pastel-First** approach. High contrast is available via toggle, but the default mode is calming.

| Role | Color | Hex | Psychology |
|:---|:---|:---|:---|
| **Primary** | **Gentle Iris** | `#6C5CE7` | Calming creativity, trust, magic. |
| **Secondary** | **Sun Ray** | `#FDCB6E` | Warmth, energy, attention (without alarm). |
| **Action** | **Mint Green** | `#00B894` | Success, "Go", safety. |
| **Background** | **Paper White** | `#FDFBF7` | Reduces eye strain compared to pure white. |
| **Text** | **Soft Charcoal** | `#2D3436` | High readability without harsh black contrast. |

## 2. Typography 🔡
- **Headings**: `Inter` (Bold/ExtraBold). Uses simple geometry, easy to recognize.
- **Body**: `Inter` or `Open Sans` (Regular). High legibility.
- **Inclusive Option**: `OpenDyslexic` (Special toggle). Weighted bottoms help anchor letters.

## 3. Interface Shapes (Friendly UI)
- **Rounded Corners**: All cards and buttons have `border-radius: 1rem` or higher. No sharp edges = "Safe" feel.
- **Floating Cards**: Elements have soft, diffuse shadows (`box-shadow: 0 4px 6px...`) to lift them off the page, creating depth without visual clutter.
- **Large Click Targets**: Buttons are minimum 48px height. Perfect for developing motor skills.

## 4. Interaction Design 👆
- **Micro-interactions**: Buttons "bounce" slightly (`transform: scale(1.05)`) when hovered to encourage curiosity.
- **Instant Feedback**: Correct answers turn green immediately. Incorrect answers shake gently or turn orange (never harsh red).
- **Voice Support**: Integrated Text-to-Speech icons next to all major text blocks.

## 5. Layout Strategy
- **Central Focus**: One main task per screen area.
- **Icon-Driven**: Every text label is paired with a FontAwesome icon (e.g., "Lessons" + 📹).
- **Mascot Guidance**: The character "Qozha" appears to guide the user, making the site feel like a companion, not a textbook.

## 6. Accessibility First (A11y)
- **High Contrast Mode**: Yellow text on Dark Blue background.
- **Font Resizer**: Built-in `A-` / `A+` controls.
- **Screen Reader Friendly**: Semantic HTML5 (`<main>`, `<article>`, `<nav>`) and ARIA labels.
