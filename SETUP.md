# 🚀 Quick Start Guide

## Prerequisites Checklist

Before you begin, ensure you have:

- [ ] **Node.js 18+** installed (Check: `node -v`)
- [ ] **npm** or **yarn** installed (Check: `npm -v`)
- [ ] **Webcam** connected and working
- [ ] **Modern browser** (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- [ ] **HTTPS connection** (or localhost for development)
- [ ] Good **lighting** in your testing environment

## Installation Steps

### 1. Navigate to Project Directory

```bash
cd /Users/ujjwalsingh11dgmail.com/Desktop/CoverEyeTest/Frontend/covereye
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- Next.js 16+
- React 19+
- TypeScript 5+
- Tailwind CSS 4+
- MediaPipe Face Mesh (loaded from CDN at runtime)

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

### 4. Open in Browser

Navigate to `http://localhost:3000` and grant camera permissions when prompted.

## Project Architecture

```
┌─────────────────────────────────────────────────┐
│           USER INTERFACE (Browser)              │
│  ┌───────────────────────────────────────────┐ │
│  │  Next.js Pages (src/pages/index.tsx)     │ │
│  │  - Progress Stepper                       │ │
│  │  - State Management                       │ │
│  │  - Workflow Orchestration                 │ │
│  └─────────────────┬─────────────────────────┘ │
│                    │                            │
├────────────────────┼────────────────────────────┤
│           COMPONENTS LAYER                      │
│  ┌─────────────────┴─────────────────────────┐ │
│  │  CameraFeed  │  Controls  │  ResultCard   │ │
│  │  (Video +    │  (Buttons  │  (Analysis    │ │
│  │   Canvas)    │   & Steps) │   Display)    │ │
│  └─────────────────┬─────────────────────────┘ │
│                    │                            │
├────────────────────┼────────────────────────────┤
│           HOOKS LAYER                           │
│  ┌─────────────────┴─────────────────────────┐ │
│  │       useEyeTracker.ts                    │ │
│  │  - MediaPipe initialization               │ │
│  │  - Webcam management                      │ │
│  │  - Iris landmark extraction               │ │
│  │  - Real-time tracking                     │ │
│  └─────────────────┬─────────────────────────┘ │
│                    │                            │
├────────────────────┼────────────────────────────┤
│           LOGIC LAYER                           │
│  ┌─────────────────┴─────────────────────────┐ │
│  │         analyzer.ts                       │ │
│  │  - detectRefixation()                     │ │
│  │  - analyzeEyeMovement()                   │ │
│  │  - calculateMisalignmentPercentage()      │ │
│  │  - isValidTrackingData()                  │ │
│  └─────────────────┬─────────────────────────┘ │
│                    │                            │
├────────────────────┼────────────────────────────┤
│           API LAYER                             │
│  ┌─────────────────┴─────────────────────────┐ │
│  │       /api/record (POST)                  │ │
│  │  - Data validation                        │ │
│  │  - Anonymization                          │ │
│  │  - Storage (ready for DB integration)    │ │
│  └───────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

## Testing Workflow

### Step 1: Calibration (3 seconds)
- Click "Start Calibration"
- Look straight at the camera
- Keep your head steady
- System captures baseline eye position

### Step 2: Cover Left Eye (3 seconds)
- Gently cover your left eye with your hand
- Don't press on the eye
- Keep your head still
- System monitors the uncovered eye

### Step 3: Uncover & Measure (2 seconds)
- Quickly remove your hand
- Look straight ahead immediately
- System captures any eye movement (refixation)
- Movement indicates misalignment

### Step 4: View Results
- See instant analysis
- Download detailed report
- Retry test if needed

## Understanding Results

### Normal Alignment ✅
```
isMisaligned: false
direction: 'None'
magnitude: 0.00
```
- No significant eye movement detected
- Eyes remain stable when uncovered
- This is a normal result

### Exotropia (Outward) ⚠️
```
isMisaligned: true
direction: 'Exotropia (Outward)'
magnitude: 0.05 (5%)
```
- Eye moves outward when uncovered
- Indicates potential eye muscle imbalance
- Consult eye care professional

### Esotropia (Inward) ⚠️
```
isMisaligned: true
direction: 'Esotropia (Inward)'
magnitude: 0.08 (8%)
```
- Eye moves inward when uncovered
- Indicates potential eye muscle imbalance
- Consult eye care professional

## Troubleshooting

### Camera Permission Denied
```bash
Error: Failed to access webcam
```

**Solution:**
1. Chrome: Settings → Privacy and Security → Site Settings → Camera
2. Firefox: Preferences → Privacy & Security → Permissions → Camera
3. Safari: Preferences → Websites → Camera
4. Grant permission to `localhost:3000`

### MediaPipe Not Loading
```bash
Error: Failed to load MediaPipe Face Mesh
```

**Solution:**
1. Check internet connection
2. Verify CDN access: `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/`
3. Clear browser cache
4. Try different browser

### Low Tracking Quality
```
Warning: confidence < 0.5
```

**Solution:**
1. Improve lighting (natural light works best)
2. Remove reflective glasses
3. Clean camera lens
4. Position face 30-60cm from camera
5. Ensure face is centered in frame

### Build Errors

#### TypeScript Path Resolution
```bash
Error: Cannot find module '@/components/...'
```

**Solution:** Verify `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

#### Missing Dependencies
```bash
Error: Module not found: Can't resolve 'react'
```

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

## Development Commands

### Start Dev Server
```bash
npm run dev
```
- Hot reload enabled
- Available at `http://localhost:3000`
- TypeScript type checking

### Build for Production
```bash
npm run build
```
- Optimizes code
- Generates static pages
- Creates `.next` build folder

### Start Production Server
```bash
npm start
```
- Serves production build
- Requires `npm run build` first

### Run Linter
```bash
npm run lint
```
- Checks code quality
- Enforces style guide
- Reports errors

## Database Integration (Optional)

### Supabase Setup

1. Install Supabase client:
```bash
npm install @supabase/supabase-js
```

2. Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

3. Update `src/pages/api/record.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function handler(req, res) {
  const { data, error } = await supabase
    .from('screening_results')
    .insert([anonymizedData]);
  
  if (error) throw error;
  return res.json({ status: 'success', data });
}
```

### MongoDB Setup

1. Install MongoDB client:
```bash
npm install mongodb
```

2. Create `.env.local`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
```

3. Update `src/pages/api/record.ts`:
```typescript
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI!);

export default async function handler(req, res) {
  await client.connect();
  const db = client.db('eye_screening');
  const result = await db.collection('results').insertOne(anonymizedData);
  await client.close();
  return res.json({ status: 'success', data: result });
}
```

## Performance Optimization

### Reduce Bundle Size
- Use dynamic imports for heavy components
- Tree-shake unused code
- Optimize images with Next.js Image component

### Improve Tracking Speed
- Reduce `minDetectionConfidence` (0.3-0.5)
- Use lower video resolution (480p instead of 720p)
- Limit canvas redraw frequency

### Memory Management
- Clean up event listeners in `useEffect` cleanup
- Stop MediaPipe processing when not in use
- Release webcam stream when component unmounts

## Best Practices

### Code Quality
- Use TypeScript for type safety
- Follow React hooks rules
- Write descriptive variable names
- Add JSDoc comments for complex functions

### Testing Environment
- Good, diffuse lighting
- Plain background
- No reflective surfaces
- Stable camera position
- Minimal head movement

### User Experience
- Clear instructions at each step
- Visual feedback (loading states)
- Error messages with solutions
- Accessibility considerations (WCAG 2.1)

## Next Steps

After setup, consider:

1. **Customize Branding**: Update colors, logos, and text
2. **Add Database**: Integrate Supabase or MongoDB
3. **Deploy**: Push to Vercel or your hosting platform
4. **Test**: Run screening tests with various users
5. **Monitor**: Track errors and usage patterns
6. **Iterate**: Improve based on user feedback

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MediaPipe Face Mesh Guide](https://google.github.io/mediapipe/solutions/face_mesh.html)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Hooks Documentation](https://react.dev/reference/react)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## Support

For help:
- Check `DEVELOPMENT.md` for detailed documentation
- Review troubleshooting section above
- Open GitHub issue with error logs
- Check browser console for detailed errors

---

**Ready to start? Run `npm run dev` and open http://localhost:3000! 🚀**
