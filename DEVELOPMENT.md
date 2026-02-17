# 👁️ Eye Alignment Screening Tool

A modern Next.js web application for eye alignment screening using real-time webcam analysis powered by MediaPipe Face Mesh.

## 📋 Project Structure

```
src/
├── components/
│   ├── CameraFeed.tsx      # Webcam feed with MediaPipe canvas overlay
│   ├── Controls.tsx        # Start/Stop/Cover/Uncover/Submit buttons
│   └── ResultCard.tsx      # Displays eye alignment results and analysis
├── hooks/
│   └── useEyeTracker.ts    # Custom React hook for MediaPipe lifecycle
├── lib/
│   └── analyzer.ts         # Pure TypeScript logic for eye movement analysis
├── pages/
│   ├── api/
│   │   └── record.ts       # Next.js API route for storing screening data
│   └── index.tsx           # Main landing page with complete workflow
└── styles/
    └── globals.css         # Global Tailwind CSS imports
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- A webcam
- Modern browser (Chrome, Firefox, Safari, Edge)

### Installation

1. Navigate to the project directory:
```bash
cd Frontend/covereye
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📖 How to Use

### Testing Workflow

1. **Calibration** - Look directly at the camera for 3 seconds to establish baseline eye position
2. **Cover Left Eye** - Gently cover your left eye with your hand for 3 seconds
3. **Uncover & Measure** - Quickly uncover your eye; the system captures eye movement
4. **View Results** - Instant feedback on eye alignment and misalignment percentage

### Interpreting Results

- **Normal Alignment**: Eyes remain stable; no significant movement detected
- **Exotropia (Outward)**: Eye moves outward when uncovered
- **Esotropia (Inward)**: Eye moves inward when uncovered
- **Magnitude**: Represents the degree of eye movement as a percentage

## 🏗️ Architecture

### Core Components

#### `CameraFeed.tsx`
- Renders video element for webcam feed
- Uses `useEyeTracker` hook for MediaPipe integration
- Displays real-time iris landmarks on canvas overlay
- Shows tracking status and error handling

#### `Controls.tsx`
- Contextual buttons based on current screening step
- Step-specific instructions and GIFs
- Progress indicator cards
- Accessibility-first UI design

#### `ResultCard.tsx`
- Displays comprehensive test results
- Shows misalignment severity with visual indicators
- Clinical interpretation and recommendations
- Download and retry options

### Custom Hooks

#### `useEyeTracker.ts`
- Manages MediaPipe Face Mesh lifecycle
- Loads MediaPipe from CDN dynamically
- Extracts iris landmark data (indices 468-471, 473-476)
- Handles webcam permission requests
- Error handling and initialization states

### Logic Layer

#### `analyzer.ts`
Pure TypeScript utility functions:
- `detectRefixation()` - Detects eye movement between baseline and current position
- `analyzeEyeMovement()` - Compares covered vs. uncovered eye data
- `calculateMisalignmentPercentage()` - Converts magnitude to percentage
- `isValidTrackingData()` - Validates tracking quality

### API Routes

#### `/api/record` (POST)
- Receives anonymized screening data
- Validates data structure
- Returns success/error responses
- Ready for database integration (Supabase, MongoDB, Firebase)

## 🔧 Configuration

### MediaPipe Options
Edit `src/hooks/useEyeTracker.ts`:
```typescript
faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,        // Enable iris detection
  minDetectionConfidence: 0.5,  // Adjust sensitivity
  minTrackingConfidence: 0.5,
});
```

### Detection Threshold
Edit `src/lib/analyzer.ts`:
```typescript
export const detectRefixation = (
  currentIrisX: number,
  baselineX: number,
  threshold: number = 0.02  // 2% threshold
) => { ... }
```

## 🎨 Styling

- **Framework**: Tailwind CSS v4
- **Color Scheme**: Blue (primary), Green (success), Orange/Red (warnings)
- **Responsive**: Mobile-first design with grid layouts
- **Dark Mode**: Ready for implementation

## 📊 Data Flow

```
User Camera Input
    ↓
MediaPipe Face Mesh (Iris Detection)
    ↓
useEyeTracker Hook (Data Extraction)
    ↓
Main Page State Management
    ↓
analyzer.ts (Movement Analysis)
    ↓
ResultCard (UI Display)
    ↓
/api/record (Backend Storage)
```

## 🔐 Privacy & Security

- **Anonymization**: Data is anonymized before sending to API
- **Client-Side Processing**: All eye tracking happens locally
- **No Video Storage**: Video feed is never recorded or transmitted
- **Session IDs**: Unique session identifiers instead of user IDs
- **Date Bucketing**: Timestamps are bucketed by date only

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📦 Environment Variables

Create `.env.local`:
```
# Optional: Backend database configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
DATABASE_URL=your_database_url
```

## 🐛 Troubleshooting

### Camera Not Working
- Check browser permissions (Settings → Privacy & Security → Camera)
- Ensure HTTPS (except localhost)
- Try a different browser

### MediaPipe Not Loading
- Check internet connection (CDN access required)
- Verify `https://cdn.jsdelivr.net` is not blocked
- Check browser console for errors

### Low Tracking Quality
- Improve lighting conditions
- Reduce glare/reflections
- Remove glasses/sunglasses if possible
- Maintain steady head position

## 📚 API Documentation

### POST /api/record

**Request Body:**
```json
{
  "analysisResult": {
    "isMisaligned": boolean,
    "direction": "None" | "Exotropia (Outward)" | "Esotropia (Inward)",
    "magnitude": number
  },
  "timestamp": "2024-01-29T15:30:00.000Z",
  "sessionId": "session_1234567890"
}
```

**Response (Success):**
```json
{
  "status": "success",
  "message": "Screening data recorded successfully",
  "data": {
    "recordedAt": "2024-01-29T15:30:01.000Z",
    "recordId": "rec_1234567890"
  }
}
```

**Response (Error):**
```json
{
  "status": "error",
  "message": "Missing required fields: analysisResult, timestamp"
}
```

## 🔄 Next Steps & Future Enhancements

- [ ] Database integration (Supabase/MongoDB)
- [ ] User authentication and profiles
- [ ] Historical test results
- [ ] Multi-language support
- [ ] Accessibility improvements (WCAG 2.1)
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] PDF report generation
- [ ] Integration with EHR systems
- [ ] AI-powered analysis improvements

## 📄 License

MIT License - See LICENSE file for details

## ⚠️ Medical Disclaimer

This tool is for **screening purposes only** and does **NOT** replace professional eye examination. Always consult with an ophthalmologist or optometrist for diagnosis and treatment of eye conditions.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check existing documentation
- Review troubleshooting section

---

**Built with ❤️ using Next.js, React, and MediaPipe**
