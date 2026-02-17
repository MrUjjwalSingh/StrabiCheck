# ✅ Testing Checklist

Use this checklist to verify your Eye Alignment Screening Tool is working correctly.

## Pre-Testing Setup

- [ ] Development server is running (`npm run dev`)
- [ ] Browser is open at `http://localhost:3000`
- [ ] Camera permissions granted
- [ ] Good lighting in room
- [ ] Face positioned 30-60cm from camera
- [ ] No reflective glasses worn

## Functional Testing

### 1. Initial Load
- [ ] Page loads without errors
- [ ] Header displays: "👁️ Eye Alignment Screening Tool"
- [ ] Progress stepper shows 5 steps
- [ ] Camera feed placeholder visible
- [ ] "Start Calibration" button is enabled
- [ ] Info panel shows "How It Works" instructions

### 2. Camera Initialization
- [ ] Click "Start Calibration"
- [ ] Browser prompts for camera permission (if first time)
- [ ] Camera feed appears
- [ ] Video is not blurry or frozen
- [ ] Green "Tracking" indicator appears
- [ ] No error messages displayed

### 3. Calibration Phase (3 seconds)
- [ ] Progress stepper highlights "Calibrate" (step 2)
- [ ] Blue progress bar animates
- [ ] Instructions say "Calibrating... Keep head still"
- [ ] Iris landmark dots appear on eyes (red dots)
- [ ] Auto-transitions to "Cover Left" after 3 seconds

### 4. Cover Left Eye Phase
- [ ] Progress stepper highlights "Cover Left" (step 3)
- [ ] Instructions display covering guidelines
- [ ] Camera continues tracking
- [ ] "Proceed to Next Step" button appears
- [ ] Can cover left eye with hand
- [ ] Right eye tracking continues

### 5. Uncover & Measure Phase
- [ ] Click "Proceed to Next Step"
- [ ] Progress stepper highlights "Measure" (step 4)
- [ ] Instructions say "Remove hand from eye"
- [ ] "Measurement Complete" button appears
- [ ] Auto-transitions after 2 seconds

### 6. Results Display
- [ ] Progress stepper highlights "Results" (step 5)
- [ ] Results card displays
- [ ] Shows alignment status (Normal or Misaligned)
- [ ] Shows direction (None, Exotropia, or Esotropia)
- [ ] Shows magnitude percentage
- [ ] Severity level indicated (color-coded)
- [ ] Quick results panel shows summary
- [ ] "Retry Test" button available
- [ ] "Download Report" button available

### 7. Download Report
- [ ] Click "Download Report"
- [ ] JSON file downloads
- [ ] File name format: `eye-alignment-report-[timestamp].json`
- [ ] File contains:
  - [ ] testDate
  - [ ] sessionId
  - [ ] results (isMisaligned, direction, magnitude)
  - [ ] misalignmentPercentage
  - [ ] disclaimer

### 8. Retry Functionality
- [ ] Click "Retry Test"
- [ ] Returns to idle state (step 1)
- [ ] All data cleared
- [ ] Can start new test
- [ ] Progress stepper resets

### 9. Stop Functionality
- [ ] Start a test (any phase)
- [ ] Click "Stop" button
- [ ] Returns to idle state
- [ ] Camera stream stops
- [ ] All data cleared

## UI/UX Testing

### Responsive Design
- [ ] Desktop (1920x1080): Layout is 2-column
- [ ] Tablet (768x1024): Layout adjusts properly
- [ ] Mobile (375x667): Single column, readable

### Visual Elements
- [ ] Colors match design (blue, green, orange, red)
- [ ] Fonts are readable and consistent
- [ ] Buttons have hover effects
- [ ] Loading spinners animate smoothly
- [ ] Progress bar animates
- [ ] Status indicators update correctly

### Accessibility
- [ ] Tab navigation works
- [ ] Button labels are descriptive
- [ ] Contrast ratios are adequate
- [ ] Instructions are clear
- [ ] Error messages are helpful

## Error Handling Testing

### Camera Errors
- [ ] Deny camera permission → Shows error message
- [ ] No camera available → Shows appropriate error
- [ ] Camera in use by another app → Shows error
- [ ] Error message is clear and actionable

### Network Errors
- [ ] Disconnect internet → MediaPipe fails gracefully
- [ ] Error message displayed
- [ ] User can retry

### Edge Cases
- [ ] No face detected → System handles gracefully
- [ ] Multiple faces → Uses first face only
- [ ] Poor lighting → System continues tracking
- [ ] Fast head movements → Tracking recovers
- [ ] Face partially out of frame → Handles gracefully

## API Testing

### POST /api/record
- [ ] Complete a test with results
- [ ] Check browser Network tab
- [ ] Request sent to `/api/record`
- [ ] Request contains:
  - [ ] analysisResult
  - [ ] timestamp
  - [ ] sessionId
- [ ] Response status is 200
- [ ] Response contains success message

### API Validation
- [ ] Send empty request → Returns 400 error
- [ ] Send malformed data → Returns 400 error
- [ ] Send valid data → Returns 200 success

## Performance Testing

### Load Time
- [ ] Initial page load < 3 seconds
- [ ] Time to interactive < 5 seconds
- [ ] Camera initializes < 2 seconds

### Runtime Performance
- [ ] No lag during tracking
- [ ] Smooth transitions between steps
- [ ] No memory leaks (check DevTools)
- [ ] CPU usage reasonable (< 50%)

### Browser Compatibility
- [ ] Chrome (latest) ✅
- [ ] Firefox (latest) ✅
- [ ] Safari (latest) ✅
- [ ] Edge (latest) ✅

## Code Quality

### Console Checks
- [ ] No console errors
- [ ] No console warnings (except expected)
- [ ] MediaPipe loads successfully
- [ ] All resources load (check Network tab)

### Build Checks
```bash
npm run build
```
- [ ] Build completes without errors
- [ ] No TypeScript errors
- [ ] No linting errors
- [ ] Bundle size reasonable

## Documentation Verification

- [ ] README.md exists and is accurate
- [ ] SETUP.md has clear instructions
- [ ] DEVELOPMENT.md has technical details
- [ ] VISUAL_GUIDE.md has diagrams
- [ ] PROJECT_SUMMARY.md summarizes status

## Security & Privacy

- [ ] No video recording
- [ ] No video transmission
- [ ] Data anonymized before API
- [ ] Session IDs instead of user IDs
- [ ] No sensitive data in console logs
- [ ] HTTPS in production (localhost OK for dev)

## Real-World Scenarios

### Scenario 1: First-Time User
- [ ] Clear instructions at each step
- [ ] Progress is obvious
- [ ] Can complete test without confusion
- [ ] Results are understandable

### Scenario 2: Normal Alignment
- [ ] System detects no movement
- [ ] Shows "Normal Alignment"
- [ ] Green checkmark displayed
- [ ] Magnitude is ~0%

### Scenario 3: Misalignment Detected
- [ ] System detects eye movement
- [ ] Shows "Misalignment Detected"
- [ ] Direction is correct (Exotropia or Esotropia)
- [ ] Magnitude > 0%
- [ ] Appropriate severity level
- [ ] Recommendation to see professional

## Final Checks

- [ ] All features work as expected
- [ ] No breaking bugs
- [ ] Performance is acceptable
- [ ] UI is polished and professional
- [ ] Documentation is comprehensive
- [ ] Ready for user testing

## Test Results

**Date:** _______________  
**Tester:** _______________  
**Browser:** _______________  
**Device:** _______________  

**Overall Status:** ⭐⭐⭐⭐⭐ (1-5 stars)

**Issues Found:**
```
1. 
2. 
3. 
```

**Notes:**
```


```

---

## Quick Test Script

For rapid testing, follow this sequence:

```
1. npm run dev
2. Open http://localhost:3000
3. Grant camera permission
4. Click "Start Calibration"
5. Wait 3 seconds
6. Click "Proceed to Next Step"
7. Wait 2 seconds
8. View results
9. Download report
10. Click "Retry Test"
```

**Expected Duration:** ~15 seconds per test

---

## Automated Testing (Future)

Consider adding these automated tests:

```bash
# Unit tests
npm test

# E2E tests
npx playwright test

# Visual regression
npm run test:visual

# Performance
npm run lighthouse
```

---

**✅ Complete this checklist before considering the project ready for production!**
