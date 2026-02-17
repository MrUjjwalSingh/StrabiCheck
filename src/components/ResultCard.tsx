'use client';

import React from 'react';
import { AnalysisResult } from '@/lib/analyzer';

interface ResultCardProps {
  result?: AnalysisResult | null;
  misalignmentPercentage?: number;
  isLoading?: boolean;
  onRetry?: () => void;
  onDownload?: () => void;
}

const getDirectionIcon = (direction: string): string => {
  switch (direction) {
    case 'Exotropia (Outward)':
      return '👀'; // Eyes looking outward
    case 'Esotropia (Inward)':
      return '🔗'; // Eyes crossing inward
    default:
      return '✓';
  }
};

const getSeverityLevel = (magnitude: number): { level: string; color: string; bgColor: string } => {
  if (magnitude === 0) {
    return { level: 'Normal', color: 'text-green-700', bgColor: 'bg-green-100' };
  } else if (magnitude < 0.05) {
    return { level: 'Mild', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
  } else if (magnitude < 0.1) {
    return { level: 'Moderate', color: 'text-orange-700', bgColor: 'bg-orange-100' };
  } else {
    return { level: 'Significant', color: 'text-red-700', bgColor: 'bg-red-100' };
  }
};

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  misalignmentPercentage = 0,
  isLoading = false,
  onRetry,
  onDownload,
}) => {
  if (isLoading) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <div className="text-center space-y-4">
          <div className="inline-block">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-gray-600 font-medium">Analyzing eye alignment data...</p>
          <p className="text-sm text-gray-500">This may take a few moments</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <p className="text-center text-gray-500">No results available. Please complete the test.</p>
      </div>
    );
  }

  const severity = getSeverityLevel(result.magnitude);
  const directionIcon = getDirectionIcon(result.direction);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Main Result Card */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className={`${severity.bgColor} px-6 py-4 border-b-2 border-gray-200`}>
          <h2 className={`text-2xl font-bold ${severity.color}`}>
            Eye Alignment Assessment
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Test completed at {new Date().toLocaleTimeString()}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Alignment Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status Box */}
            <div className={`${severity.bgColor} rounded-lg p-4 text-center`}>
              <p className="text-gray-700 text-sm font-semibold mb-2">Alignment Status</p>
              <p className={`text-3xl font-bold ${severity.color} mb-2`}>
                {result.isMisaligned ? '⚠️' : '✓'}
              </p>
              <p className={`text-lg font-semibold ${severity.color}`}>
                {result.isMisaligned ? 'Misalignment Detected' : 'Normal Alignment'}
              </p>
              <p className={`text-sm ${severity.color} mt-1`}>{severity.level} Severity</p>
            </div>

            {/* Direction Box */}
            <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-200">
              <p className="text-gray-700 text-sm font-semibold mb-2">Direction of Movement</p>
              <p className="text-4xl mb-2">{directionIcon}</p>
              <p className="text-lg font-semibold text-blue-900">{result.direction}</p>
              {result.isMisaligned && (
                <p className="text-xs text-blue-700 mt-2">
                  Movement detected during uncovering
                </p>
              )}
            </div>
          </div>

          {/* Measurement Details */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200">
            <h3 className="font-semibold text-gray-800">Measurement Details</h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Magnitude of Misalignment:</span>
                <span className="font-mono font-semibold text-gray-900">
                  {(result.magnitude * 100).toFixed(2)}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-300 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-300 ${
                    result.magnitude === 0
                      ? 'bg-green-500'
                      : result.magnitude < 0.05
                        ? 'bg-yellow-500'
                        : result.magnitude < 0.1
                          ? 'bg-orange-500'
                          : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(result.magnitude * 1000, 100)}%` }}
                />
              </div>

              <div className="text-xs text-gray-500 mt-2">
                Scale: 0% (Normal) → 10%+ (Significant)
              </div>
            </div>
          </div>

          {/* Clinical Notes */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="font-semibold text-gray-800 mb-3">📋 What This Means</h3>
            {result.isMisaligned ? (
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <span className="font-semibold">Eye Movement Detected:</span> When your eye was
                  uncovered, it moved from its resting position.
                </p>
                <p>
                  <span className="font-semibold">Direction:</span> The eye moved{' '}
                  {result.direction === 'Exotropia (Outward)' ? 'outward' : 'inward'}.
                </p>
                <p className="text-xs text-blue-900 mt-3 p-2 bg-white rounded border border-blue-200">
                  💡 <span className="font-semibold">Recommendation:</span> Consult an eye care
                  professional for a comprehensive evaluation.
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-700">
                ✓ Your eyes remained stable during the test. No significant eye movement was
                detected. This is a normal result.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          onClick={onRetry}
          className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition-all shadow-md hover:shadow-lg"
        >
          🔄 Retake Test
        </button>

        <button
          onClick={onDownload}
          className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all shadow-md hover:shadow-lg"
        >
          📥 Download Report
        </button>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
        <p className="text-xs text-yellow-900">
          <span className="font-semibold">⚠️ Disclaimer:</span> This tool is for screening
          purposes only and does not replace a professional eye examination. Please consult an
          ophthalmologist or optometrist for diagnosis and treatment.
        </p>
      </div>
    </div>
  );
};
