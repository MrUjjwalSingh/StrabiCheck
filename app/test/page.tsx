'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import Link from 'next/link';
import { CameraFeed } from '@/components/CameraFeed';
import {
  AnalysisResult,
  CalibrationData,
  EyeTrackingData,
  analyzeEyeMovement,
  calculateMisalignmentPercentage,
  isValidTrackingData,
} from '@/lib/analyzer';

type TestPhase = 'idle' | 'calibration' | 'coverLeft' | 'uncoverLeft' | 'coverRight' | 'uncoverRight' | 'analyzing' | 'complete';

interface TestState {
  phase: TestPhase;
  countdown: number;
  calibrationData: CalibrationData | null;
  leftEyeCoveredData: EyeTrackingData[];
  leftEyeUncoveredData: EyeTrackingData[];
  rightEyeCoveredData: EyeTrackingData[];
  rightEyeUncoveredData: EyeTrackingData[];
  result: AnalysisResult | null;
  sessionId: string;
}

const ProgressStepper: React.FC<{ currentPhase: TestPhase }> = ({ currentPhase }) => {
  const steps: { phase: TestPhase; label: string; icon: string }[] = [
    { phase: 'idle', label: 'Start', icon: '▶️' },
    { phase: 'calibration', label: 'Calibrate', icon: '🎯' },
    { phase: 'coverLeft', label: 'Cover Left', icon: '🫸' },
    { phase: 'uncoverLeft', label: 'Uncover Left', icon: '👁️' },
    { phase: 'coverRight', label: 'Cover Right', icon: '🫷' },
    { phase: 'uncoverRight', label: 'Uncover Right', icon: '👁️' },
    { phase: 'complete', label: 'Results', icon: '✅' },
  ];

  const phaseOrder = ['idle', 'calibration', 'coverLeft', 'uncoverLeft', 'coverRight', 'uncoverRight', 'analyzing', 'complete'];
  const currentIndex = phaseOrder.indexOf(currentPhase);

  return (
    <div className="w-full max-w-4xl mx-auto mb-12">
      <div className="flex justify-between items-center">
        {steps.map((step, index) => {
          const stepIndex = phaseOrder.indexOf(step.phase);
          const isActive = stepIndex === currentIndex;
          const isCompleted = stepIndex < currentIndex;

          return (
            <React.Fragment key={step.phase}>
              <div className="flex flex-col items-center relative z-10">
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${isActive
                    ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white scale-110 shadow-lg shadow-blue-500/50'
                    : isCompleted
                      ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md'
                      : 'bg-white/20 backdrop-blur-sm text-white border-2 border-white/30'
                    }`}
                >
                  {isCompleted ? '✓' : step.icon}
                </div>
                <p className={`text-xs mt-3 text-center font-semibold transition-colors ${isActive ? 'text-white' : 'text-blue-200'}`}>
                  {step.label}
                </p>
              </div>

              {index < steps.length - 1 && (
                <div className="flex-1 h-1 mx-3 rounded-full relative" style={{ minWidth: '40px' }}>
                  <div className="absolute inset-0 bg-white/20 rounded-full" />
                  <div
                    className={`absolute inset-0 rounded-full transition-all duration-500 ${isCompleted ? 'bg-gradient-to-r from-green-500 to-emerald-500 w-full' : 'w-0'
                      }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

const FocusSpot: React.FC = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
      <div className="relative">
        {/* Center dot */}
        <div className="w-6 h-6 bg-white rounded-full shadow-lg shadow-white/50 animate-pulse" />
        {/* Crosshair lines */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-16 h-0.5 bg-white/70 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          <div className="h-16 w-0.5 bg-white/70 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        {/* Outer ring */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 border-2 border-white/40 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
      </div>
    </div>
  );
};

const InstructionOverlay: React.FC<{ phase: TestPhase; countdown: number }> = ({ phase, countdown }) => {
  const getInstruction = () => {
    switch (phase) {
      case 'idle':
        return { text: 'Click "Start Test" to begin', color: 'text-blue-300' };
      case 'calibration':
        return { text: `Look at the center dot and keep still (${countdown}s)`, color: 'text-green-300' };
      case 'coverLeft':
        return { text: `Cover your LEFT eye with your hand (${countdown}s)`, color: 'text-yellow-300' };
      case 'uncoverLeft':
        return { text: `Uncover your LEFT eye and look at the center (${countdown}s)`, color: 'text-cyan-300' };
      case 'coverRight':
        return { text: `Cover your RIGHT eye with your hand (${countdown}s)`, color: 'text-orange-300' };
      case 'uncoverRight':
        return { text: `Uncover your RIGHT eye and look at the center (${countdown}s)`, color: 'text-lime-300' };
      case 'analyzing':
        return { text: 'Analyzing results...', color: 'text-purple-300' };
      case 'complete':
        return { text: 'Test complete!', color: 'text-green-300' };
      default:
        return { text: '', color: 'text-white' };
    }
  };

  const instruction = getInstruction();

  if (!instruction.text) return null;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
      <div className="bg-black/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/30 shadow-2xl">
        <p className={`text-xl font-bold ${instruction.color} text-center whitespace-nowrap`}>
          {instruction.text}
        </p>
      </div>
    </div>
  );
};

export default function TestPage() {
  const [state, setState] = useState<TestState>({
    phase: 'idle',
    countdown: 0,
    calibrationData: null,
    leftEyeCoveredData: [],
    leftEyeUncoveredData: [],
    rightEyeCoveredData: [],
    rightEyeUncoveredData: [],
    result: null,
    sessionId: `session_${Date.now()}`,
  });

  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const phaseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle tracking updates
  const handleTrackingUpdate = useCallback(
    (data: EyeTrackingData | null) => {
      if (!data || !isValidTrackingData(data)) return;

      setState((prev) => {
        if (prev.phase === 'calibration' && !prev.calibrationData) {
          return {
            ...prev,
            calibrationData: {
              leftIrisX: data.leftIrisX,
              rightIrisX: data.rightIrisX,
              timestamp: data.timestamp,
            },
          };
        } else if (prev.phase === 'coverLeft') {
          return {
            ...prev,
            leftEyeCoveredData: [...prev.leftEyeCoveredData, data],
          };
        } else if (prev.phase === 'uncoverLeft') {
          return {
            ...prev,
            leftEyeUncoveredData: [...prev.leftEyeUncoveredData, data],
          };
        } else if (prev.phase === 'coverRight') {
          return {
            ...prev,
            rightEyeCoveredData: [...prev.rightEyeCoveredData, data],
          };
        } else if (prev.phase === 'uncoverRight') {
          return {
            ...prev,
            rightEyeUncoveredData: [...prev.rightEyeUncoveredData, data],
          };
        }
        return prev;
      });
    },
    []
  );

  // Countdown timer
  useEffect(() => {
    if (state.countdown > 0 && state.phase !== 'idle' && state.phase !== 'complete') {
      countdownIntervalRef.current = setInterval(() => {
        setState((prev) => {
          const newCountdown = prev.countdown - 1;
          if (newCountdown <= 0) {
            // Auto-progress to next phase
            if (prev.phase === 'calibration') {
              return { ...prev, phase: 'coverLeft', countdown: 5 };
            } else if (prev.phase === 'coverLeft') {
              return { ...prev, phase: 'uncoverLeft', countdown: 3 };
            } else if (prev.phase === 'uncoverLeft') {
              return { ...prev, phase: 'coverRight', countdown: 5 };
            } else if (prev.phase === 'coverRight') {
              return { ...prev, phase: 'uncoverRight', countdown: 3 };
            } else if (prev.phase === 'uncoverRight') {
              return { ...prev, phase: 'analyzing', countdown: 0 };
            }
          }
          return { ...prev, countdown: newCountdown };
        });
      }, 1000);

      return () => {
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
        }
      };
    }
  }, [state.countdown, state.phase]);

  // Handle analyzing phase
  useEffect(() => {
    if (state.phase === 'analyzing' && state.calibrationData) {
      phaseTimeoutRef.current = setTimeout(() => {
        console.log('=== ANALYSIS START ===');
        console.log('Calibration Data:', state.calibrationData);
        console.log('Left Eye Covered Data Points:', state.leftEyeCoveredData.length);
        console.log('Left Eye Uncovered Data Points:', state.leftEyeUncoveredData.length);
        console.log('Right Eye Covered Data Points:', state.rightEyeCoveredData.length);
        console.log('Right Eye Uncovered Data Points:', state.rightEyeUncoveredData.length);

        // Analyze left eye
        const leftEyeResult = analyzeEyeMovement(
          state.leftEyeCoveredData,
          state.leftEyeUncoveredData,
          state.calibrationData!
        );

        console.log('Left Eye Analysis Result:', leftEyeResult);
        console.log('=== ANALYSIS END ===');

        // For now, just use left eye result
        // TODO: Combine both eyes analysis
        setState((prev) => ({
          ...prev,
          phase: 'complete',
          result: leftEyeResult,
        }));
      }, 2000);

      return () => {
        if (phaseTimeoutRef.current) {
          clearTimeout(phaseTimeoutRef.current);
        }
      };
    }
  }, [state.phase, state.calibrationData, state.leftEyeCoveredData, state.leftEyeUncoveredData]);

  // Start test
  const handleStartTest = useCallback(() => {
    setState({
      phase: 'calibration',
      countdown: 3,
      calibrationData: null,
      leftEyeCoveredData: [],
      leftEyeUncoveredData: [],
      rightEyeCoveredData: [],
      rightEyeUncoveredData: [],
      result: null,
      sessionId: `session_${Date.now()}`,
    });
  }, []);

  // Restart test
  const handleRestart = useCallback(() => {
    setState({
      phase: 'idle',
      countdown: 0,
      calibrationData: null,
      leftEyeCoveredData: [],
      leftEyeUncoveredData: [],
      rightEyeCoveredData: [],
      rightEyeUncoveredData: [],
      result: null,
      sessionId: `session_${Date.now()}`,
    });
  }, []);

  // Cancel test
  const handleCancel = useCallback(() => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    handleRestart();
  }, [handleRestart]);

  // Download report
  const handleDownload = useCallback(() => {
    if (!state.result) return;

    const report = {
      testDate: new Date().toISOString(),
      sessionId: state.sessionId,
      results: state.result,
      misalignmentPercentage: calculateMisalignmentPercentage(state.result.magnitude),
      disclaimer: 'This test is for screening purposes only and does not replace professional eye examination.',
    };

    const element = document.createElement('a');
    element.setAttribute('href', `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(report, null, 2))}`);
    element.setAttribute('download', `eye-alignment-report-${Date.now()}.json`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }, [state.result, state.sessionId]);

  const isTrackingActive = state.phase !== 'idle' && state.phase !== 'complete';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-white hover:text-blue-300 transition-colors group">
              <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-semibold">Back to Home</span>
            </Link>
            <div className="text-center">
              <h1 className="text-2xl font-bold">👁️ Eye Alignment Test</h1>
              <p className="text-sm text-blue-200">Cover-Uncover Screening</p>
            </div>
            <div className="w-32" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Stepper */}
        <ProgressStepper currentPhase={state.phase} />

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Camera Feed */}
          <div className="lg:col-span-2">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="text-2xl">📷</span>
                Camera Feed
              </h2>
              <div className="relative">
                <CameraFeed isActive={isTrackingActive} onTrackingUpdate={handleTrackingUpdate} showOverlay={false} />

                {/* Focus Spot - only show during active test */}
                {isTrackingActive && <FocusSpot />}

                {/* Instruction Overlay */}
                <InstructionOverlay phase={state.phase} countdown={state.countdown} />
              </div>

              {/* Controls */}
              <div className="mt-6 flex gap-4 justify-center">
                {state.phase === 'idle' && (
                  <button
                    onClick={handleStartTest}
                    className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
                  >
                    🚀 Start Test
                  </button>
                )}

                {state.phase !== 'idle' && state.phase !== 'complete' && (
                  <button
                    onClick={handleCancel}
                    className="px-6 py-3 bg-red-500/80 hover:bg-red-500 rounded-full font-semibold transition-all duration-300"
                  >
                    ❌ Cancel
                  </button>
                )}

                {state.phase === 'complete' && (
                  <>
                    <button
                      onClick={handleRestart}
                      className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
                    >
                      🔄 Restart Test
                    </button>
                    <button
                      onClick={handleDownload}
                      className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 hover:scale-105"
                    >
                      📥 Download Report
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Instructions or Results */}
          <div className="lg:col-span-1">
            {state.phase === 'complete' && state.result ? (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">📊</span>
                  Results
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-white/20">
                    <span className="text-blue-200">Status:</span>
                    <span className={`font-bold text-lg ${state.result.isMisaligned ? 'text-orange-400' : 'text-green-400'}`}>
                      {state.result.isMisaligned ? '⚠️ Misaligned' : '✓ Normal'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-white/20">
                    <span className="text-blue-200">Direction:</span>
                    <span className="font-semibold">{state.result.direction}</span>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <span className="text-blue-200">Magnitude:</span>
                    <span className="font-semibold">{(state.result.magnitude * 100).toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl sticky top-24">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">ℹ️</span>
                  How It Works
                </h2>
                <ol className="space-y-4 text-sm">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center font-bold shadow-md">
                      1
                    </span>
                    <div>
                      <strong className="block mb-1">Calibrate</strong>
                      <span className="text-blue-200">Look at the center dot for 3 seconds</span>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center font-bold shadow-md">
                      2
                    </span>
                    <div>
                      <strong className="block mb-1">Cover Left Eye</strong>
                      <span className="text-blue-200">Cover your left eye for 5 seconds</span>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-pink-500 to-red-600 rounded-full flex items-center justify-center font-bold shadow-md">
                      3
                    </span>
                    <div>
                      <strong className="block mb-1">Cover Right Eye</strong>
                      <span className="text-blue-200">Cover your right eye for 5 seconds</span>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center font-bold shadow-md">
                      4
                    </span>
                    <div>
                      <strong className="block mb-1">Results</strong>
                      <span className="text-blue-200">Get instant feedback on alignment</span>
                    </div>
                  </li>
                </ol>
                <div className="mt-6 p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-xl">
                  <p className="text-sm text-yellow-100">
                    💡 <strong>Tip:</strong> Keep your head still and look at the center dot throughout the test.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-8 px-4 sm:px-6 lg:px-8 bg-black/20 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center text-sm text-blue-200">
          <p className="mb-2">
            ⚠️ <strong className="text-white">Medical Disclaimer:</strong> This tool is for screening purposes only and does not replace professional medical examination.
          </p>
          <p>Always consult with an eye care professional for diagnosis and treatment.</p>
        </div>
      </footer>
    </div>
  );
}
