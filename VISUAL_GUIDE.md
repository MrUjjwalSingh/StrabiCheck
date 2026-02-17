# 🎨 Visual Component Guide

## Component Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                     Main Page (index.tsx)                   │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │          Progress Stepper Component                │   │
│  │  [1] ──── [2] ──── [3] ──── [4] ──── [5]         │   │
│  │ Start  Calibrate Cover  Measure Results           │   │
│  └────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────┐  ┌──────────────────────┐   │
│  │   CameraFeed Component  │  │  Info/Results Panel  │   │
│  │  ┌──────────────────┐   │  │                      │   │
│  │  │  Video Element   │   │  │  📋 Instructions     │   │
│  │  │  (Hidden)        │   │  │                      │   │
│  │  └──────────────────┘   │  │  or                  │   │
│  │  ┌──────────────────┐   │  │                      │   │
│  │  │  Canvas Overlay  │   │  │  📊 Quick Results    │   │
│  │  │  (Iris points)   │   │  │                      │   │
│  │  └──────────────────┘   │  └──────────────────────┘   │
│  │  🔴 Tracking Status     │                              │
│  └─────────────────────────┘                              │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │            Controls Component                      │   │
│  │  [▶️ Start] [⏹️ Stop] [✓ Submit]                  │   │
│  │                                                    │   │
│  │  📋 Step-Specific Instructions                     │   │
│  └────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │           ResultCard Component (when complete)     │   │
│  │  ┌──────────────┐  ┌──────────────┐               │   │
│  │  │   Status     │  │  Direction   │               │   │
│  │  │  ✅ Normal   │  │  👁️ None     │               │   │
│  │  └──────────────┘  └──────────────┘               │   │
│  │  Magnitude: ████░░░░░░ 2.5%                       │   │
│  │  [🔄 Retry] [📥 Download Report]                  │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## State Flow Diagram

```
┌─────────┐
│  IDLE   │ ← Initial State
└────┬────┘
     │ Click "Start Calibration"
     ▼
┌─────────────┐
│ CALIBRATING │ ← 3 seconds
└─────┬───────┘   Capture baseline eye position
      │ Auto-transition
      ▼
┌───────────────┐
│ COVERING LEFT │ ← User covers left eye
└───────┬───────┘   System tracks uncovered right eye
        │ Click "Proceed"
        ▼
┌────────────┐
│ UNCOVERING │ ← User uncovers left eye
└─────┬──────┘   System captures refixation movement
      │ Auto-transition (2 sec)
      ▼
┌──────────┐
│ COMPLETE │ ← Display results
└─────┬────┘
      │ Click "Retry"
      └──────────┐
                 │
                 ▼
            Back to IDLE
```

## Data Flow Architecture

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                    FRONTEND (Browser)                  ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                        ┃
┃  📹 Webcam Stream                                      ┃
┃       ↓                                                ┃
┃  🧠 MediaPipe Face Mesh (CDN)                         ┃
┃       ↓                                                ┃
┃  👁️ Iris Landmarks [468-476]                          ┃
┃       ↓                                                ┃
┃  🪝 useEyeTracker Hook                                ┃
┃       │                                                ┃
┃       ├─→ Extract: leftIrisX, rightIrisX              ┃
┃       ├─→ Extract: leftIrisY, rightIrisY              ┃
┃       └─→ Calculate: confidence, timestamp            ┃
┃              ↓                                         ┃
┃  📊 State Management (React)                          ┃
┃       │                                                ┃
┃       ├─→ calibrationData                             ┃
┃       ├─→ coveredEyeData[]                            ┃
┃       └─→ uncoveredEyeData[]                          ┃
┃              ↓                                         ┃
┃  🔬 analyzer.ts (Pure Logic)                          ┃
┃       │                                                ┃
┃       ├─→ detectRefixation()                          ┃
┃       └─→ analyzeEyeMovement()                        ┃
┃              ↓                                         ┃
┃  📈 AnalysisResult                                     ┃
┃       {                                                ┃
┃         isMisaligned: boolean,                        ┃
┃         direction: string,                            ┃
┃         magnitude: number                             ┃
┃       }                                                ┃
┃              ↓                                         ┃
┃  🖥️ ResultCard Display                                ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
                   │ POST /api/record
                   ↓
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                 BACKEND (Next.js API)                  ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                        ┃
┃  🔐 Validate Request                                   ┃
┃       ↓                                                ┃
┃  🎭 Anonymize Data                                     ┃
┃       ↓                                                ┃
┃  💾 Store in Database (Optional)                       ┃
┃       │                                                ┃
┃       ├─→ Supabase                                     ┃
┃       ├─→ MongoDB                                      ┃
┃       └─→ Firebase                                     ┃
┃              ↓                                         ┃
┃  ✅ Return Success Response                            ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

## MediaPipe Face Mesh Iris Landmarks

```
         ┌─────────────────────┐
         │                     │
         │     Face Mesh       │
         │   (468 points)      │
         │                     │
         │   ┌───┐   ┌───┐    │
         │   │ L │   │ R │    │  L = Left Eye (468-471)
         │   │ I │   │ I │    │  R = Right Eye (473-476)
         │   │ R │   │ R │    │
         │   │ I │   │ I │    │  Each iris: 4 landmark points
         │   │ S │   │ S │    │
         │   └───┘   └───┘    │
         │                     │
         └─────────────────────┘

Left Iris Center = Average(468, 469, 470, 471)
Right Iris Center = Average(473, 474, 475, 476)
```

## Cover Test Mechanics

```
NORMAL ALIGNMENT
═══════════════════════════════════════════════════════

Before Cover:        Cover Left Eye:      After Uncover:
    👁️     👁️             👁️     ✋          👁️     👁️
     ↓      ↓              ↓                 ↓      ↓
  [Target]              [Target]          [Target]
     ↑      ↑              ↑                 ↑      ↑
Both eyes aligned    Right eye stays   No movement needed
                     on target         (NORMAL)


EXOTROPIA (Outward Misalignment)
═══════════════════════════════════════════════════════

Before Cover:        Cover Left Eye:      After Uncover:
    👁️     👁️             👁️     ✋          👁️ ←  👁️
     ↓  ↙                 ↓  ↙               ↓      ↓
  [Target]              [Target]          [Target]
     ↑                     ↑                 ↑
Left drifts out      Left drifts out   Left moves IN
when covered         further           to refixate
                                       (DETECTED!)


ESOTROPIA (Inward Misalignment)
═══════════════════════════════════════════════════════

Before Cover:        Cover Left Eye:      After Uncover:
    👁️     👁️             👁️     ✋          👁️ →  👁️
     ↓  ↘                 ↓  ↘               ↓      ↓
  [Target]              [Target]          [Target]
     ↑                     ↑                 ↑
Left drifts in       Left drifts in    Left moves OUT
when covered         further           to refixate
                                       (DETECTED!)
```

## Timeline Visualization

```
0s                 3s                  6s            8s        End
│                  │                   │             │         │
├──────────────────┼───────────────────┼─────────────┼─────────┤
│   CALIBRATING    │   COVERING LEFT   │ UNCOVERING  │ RESULTS │
├──────────────────┼───────────────────┼─────────────┼─────────┤
│                  │                   │             │         │
│ 📸 Capture       │ 👁️ Track         │ 📊 Detect   │ ✅ Show │
│    baseline      │    uncovered      │    refixat- │    anal-│
│    position      │    right eye      │    ion      │    ysis │
│                  │                   │             │         │
│ Store:           │ Store:            │ Store:      │ Compare:│
│ • leftIrisX      │ • leftIrisX[]     │ • leftIrisX │ covered │
│ • rightIrisX     │ • rightIrisX[]    │   (first    │    vs   │
│                  │ • timestamps      │    frame)   │uncovered│
└──────────────────┴───────────────────┴─────────────┴─────────┘
                   ▲                   ▲             ▲
                   │                   │             │
              Auto-transition     Click button   Auto-analyze
```

## File Structure Tree

```
covereye/
│
├── 📁 src/
│   ├── 📁 components/
│   │   ├── 🎬 CameraFeed.tsx        ← Webcam + Canvas
│   │   ├── 🎮 Controls.tsx          ← Button Controls
│   │   └── 📊 ResultCard.tsx        ← Results Display
│   │
│   ├── 📁 hooks/
│   │   └── 🪝 useEyeTracker.ts      ← MediaPipe Logic
│   │
│   ├── 📁 lib/
│   │   └── 🔬 analyzer.ts           ← Math/Logic
│   │
│   ├── 📁 pages/
│   │   ├── 📁 api/
│   │   │   └── 📡 record.ts         ← Backend API
│   │   └── 🏠 index.tsx             ← Main Page
│   │
│   └── 📁 styles/
│       └── 🎨 globals.css           ← Tailwind
│
├── 📁 public/
│   └── (static assets)
│
├── 📄 package.json                  ← Dependencies
├── 📄 tsconfig.json                 ← TypeScript Config
├── 📄 next.config.ts                ← Next.js Config
├── 📄 tailwind.config.ts            ← Tailwind Config
│
├── 📖 DEVELOPMENT.md                ← Full Documentation
├── 📖 SETUP.md                      ← Quick Start Guide
└── 📖 README.md                     ← Project Overview
```

## User Journey Map

```
┌──────────────────────────────────────────────────────────────┐
│                      USER JOURNEY                            │
└──────────────────────────────────────────────────────────────┘

Step 1: LANDING
┌────────────────────────────────────────┐
│ 👁️ Eye Alignment Screening Tool       │
│                                        │
│ [▶️ Start Calibration]                │
│                                        │
│ ℹ️ How it works:                       │
│ 1. Calibrate                           │
│ 2. Cover left eye                      │
│ 3. Uncover & measure                   │
│ 4. View results                        │
└────────────────────────────────────────┘
                ↓ Click Start

Step 2: CALIBRATION
┌────────────────────────────────────────┐
│ 📷 [Live Camera Feed]                  │
│    with iris tracking dots             │
│                                        │
│ 📋 Step 1: Calibration ⚙️              │
│ Look directly at the camera...         │
│ ████░░░░░░ 33%                         │
└────────────────────────────────────────┘
                ↓ Auto (3s)

Step 3: COVERING
┌────────────────────────────────────────┐
│ 📷 [Live Camera Feed]                  │
│                                        │
│ 👁️ Step 2: Cover Left Eye              │
│ • Use hand to cover left eye           │
│ • Keep head straight                   │
│ • Hold for 3 seconds                   │
│                                        │
│ [→ Proceed to Next Step]               │
└────────────────────────────────────────┘
                ↓ Click Proceed

Step 4: UNCOVERING
┌────────────────────────────────────────┐
│ 📷 [Live Camera Feed]                  │
│                                        │
│ 👁️ Step 3: Uncover & Measure           │
│ • Remove hand from eye                 │
│ • Look straight ahead                  │
│ • Measuring movement...                │
│                                        │
│ [✓ Measurement Complete]               │
└────────────────────────────────────────┘
                ↓ Auto (2s)

Step 5: RESULTS
┌────────────────────────────────────────┐
│ 📊 Test Results                        │
│                                        │
│ Status: ✅ Normal Alignment            │
│ Direction: None                        │
│ Magnitude: 0.00%                       │
│                                        │
│ ✓ Your eyes remained stable            │
│                                        │
│ [🔄 Retake Test] [📥 Download Report] │
└────────────────────────────────────────┘
```

## Color Scheme

```
PRIMARY COLORS
──────────────────────────────────────────
🔵 Blue (#2563EB)      - Primary actions, headers
🟢 Green (#10B981)     - Success, normal results
🟠 Orange (#F59E0B)    - Warnings, moderate issues
🔴 Red (#EF4444)       - Errors, critical issues

NEUTRAL COLORS
──────────────────────────────────────────
⚫ Gray-900 (#111827)  - Text, dark elements
⚪ Gray-50 (#F9FAFB)   - Backgrounds, light elements
⬜ White (#FFFFFF)     - Cards, containers

SEMANTIC USAGE
──────────────────────────────────────────
Calibrating:   Blue progress bar, blue background
Tracking:      Green indicator dot
Misaligned:    Orange/Red severity badges
Normal:        Green checkmarks
Instructions:  Blue information panels
Warnings:      Yellow/Amber background
```

## Responsive Breakpoints

```
📱 Mobile (< 640px)
┌──────────────┐
│   Camera     │
│              │
├──────────────┤
│   Controls   │
├──────────────┤
│    Info      │
└──────────────┘

💻 Tablet (640px - 1024px)
┌──────────────┬─────────┐
│   Camera     │  Info   │
│              │         │
├──────────────┤         │
│   Controls   │         │
└──────────────┴─────────┘

🖥️ Desktop (> 1024px)
┌──────────────────┬──────────┐
│                  │          │
│    Camera        │   Info   │
│                  │          │
├──────────────────┤          │
│                  │          │
│    Controls      │          │
│                  │          │
└──────────────────┴──────────┘
```

---

**This visual guide helps understand the architecture at a glance! 👁️✨**
