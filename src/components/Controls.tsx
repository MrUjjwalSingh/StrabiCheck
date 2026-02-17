'use client';

import React from 'react';

interface ControlsProps {
  onStart?: () => void;
  onStop?: () => void;
  onCoverLeft?: () => void;
  onUncover?: () => void;
  onSubmit?: () => void;
  isTrackingActive?: boolean;
  currentStep?: 'idle' | 'calibrating' | 'coveringLeft' | 'uncovering' | 'complete';
  isLoading?: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  onStart,
  onStop,
  onCoverLeft,
  onUncover,
  onSubmit,
  isTrackingActive = false,
  currentStep = 'idle',
  isLoading = false,
}) => {
  const buttonClass =
    'px-6 py-3 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
  const primaryButtonClass = `${buttonClass} bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg`;
  const secondaryButtonClass = `${buttonClass} bg-gray-200 hover:bg-gray-300 text-gray-800 shadow-md hover:shadow-lg`;
  const dangerButtonClass = `${buttonClass} bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg`;
  const successButtonClass = `${buttonClass} bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg`;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Main Control Buttons */}
      <div className="flex flex-wrap gap-3 justify-center">
        {/* Start Button */}
        <button
          onClick={onStart}
          disabled={isTrackingActive || isLoading || currentStep !== 'idle'}
          className={primaryButtonClass}
        >
          {isLoading ? (
            <>
              <span className="animate-spin inline-block mr-2">⚙️</span>
              Starting...
            </>
          ) : (
            <>
              ▶️ Start Calibration
            </>
          )}
        </button>

        {/* Stop Button */}
        <button
          onClick={onStop}
          disabled={!isTrackingActive || isLoading}
          className={dangerButtonClass}
        >
          ⏹️ Stop
        </button>

        {/* Submit/Results Button */}
        <button
          onClick={onSubmit}
          disabled={currentStep !== 'complete' || isLoading}
          className={successButtonClass}
        >
          {isLoading ? (
            <>
              <span className="animate-spin inline-block mr-2">⚙️</span>
              Submitting...
            </>
          ) : (
            <>
              ✓ View Results
            </>
          )}
        </button>
      </div>

      {/* Step-Specific Instructions */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-4 rounded-lg">
        {currentStep === 'idle' && (
          <div className="space-y-2">
            <p className="font-semibold text-gray-800">📍 Step 1: Calibration</p>
            <p className="text-sm text-gray-700">
              Click "Start Calibration" to begin. Look directly at the camera and keep your head
              steady.
            </p>
          </div>
        )}

        {currentStep === 'calibrating' && (
          <div className="space-y-2">
            <p className="font-semibold text-gray-800 flex items-center gap-2">
              📍 Step 1: Calibration
              <span className="inline-block animate-spin text-lg">⚙️</span>
            </p>
            <p className="text-sm text-gray-700">Calibrating your eye position... Keep your head
              still.</p>
            <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '33%' }} />
            </div>
          </div>
        )}

        {currentStep === 'coveringLeft' && (
          <div className="space-y-3">
            <p className="font-semibold text-gray-800 flex items-center gap-2">
              👁️ Step 2: Cover Left Eye
            </p>
            <div className="bg-white p-3 rounded border border-amber-200">
              <p className="text-sm text-gray-700 mb-2">
                📋 Instructions:
              </p>
              <ul className="text-sm text-gray-700 space-y-1 ml-4">
                <li>• Use your hand to gently cover your left eye</li>
                <li>• Keep your head straight and still</li>
                <li>• The system will detect when your eye is covered</li>
                <li>• Hold for 3 seconds, then click "Proceed to Next Step"</li>
              </ul>
            </div>
            <button
              onClick={onUncover}
              disabled={isLoading}
              className={`w-full ${primaryButtonClass}`}
            >
              → Proceed to Next Step
            </button>
          </div>
        )}

        {currentStep === 'uncovering' && (
          <div className="space-y-3">
            <p className="font-semibold text-gray-800 flex items-center gap-2">
              👁️ Step 3: Uncover & Measure
            </p>
            <div className="bg-white p-3 rounded border border-amber-200">
              <p className="text-sm text-gray-700 mb-2">
                📋 Instructions:
              </p>
              <ul className="text-sm text-gray-700 space-y-1 ml-4">
                <li>• Remove your hand from your left eye</li>
                <li>• Look straight ahead immediately</li>
                <li>• The system is measuring any eye movement</li>
                <li>• Click when complete</li>
              </ul>
            </div>
            <button
              onClick={onUncover}
              disabled={isLoading}
              className={`w-full ${successButtonClass}`}
            >
              ✓ Measurement Complete
            </button>
          </div>
        )}

        {currentStep === 'complete' && (
          <div className="space-y-2">
            <p className="font-semibold text-gray-800 flex items-center gap-2">
              ✅ Test Complete
            </p>
            <p className="text-sm text-gray-700">
              Your eye alignment screening is complete. Click "View Results" to see your analysis.
            </p>
          </div>
        )}
      </div>

      {/* Additional Instructions Card */}
      <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
        <p className="text-xs text-yellow-900">
          <span className="font-semibold">💡 Tip:</span> For best results, use good lighting, sit
          at arm's length from your screen, and avoid wearing sunglasses or tinted glasses.
        </p>
      </div>
    </div>
  );
};
