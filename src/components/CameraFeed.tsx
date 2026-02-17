'use client';

import React, { useEffect, useState } from 'react';
import { useEyeTracker } from '@/hooks/useEyeTracker';
import { EyeTrackingData } from '@/lib/analyzer';

interface CameraFeedProps {
  onTrackingUpdate?: (data: EyeTrackingData | null) => void;
  isActive?: boolean;
  showOverlay?: boolean;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({
  onTrackingUpdate,
  isActive = false,
  showOverlay = true,
}) => {
  const { videoRef, canvasRef, isInitialized, isTracking, error, startTracking, stopTracking } =
    useEyeTracker({
      onResults: onTrackingUpdate,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

  useEffect(() => {
    if (isActive && isInitialized && !isTracking) {
      startTracking();
    } else if (!isActive && isTracking) {
      stopTracking();
    }
  }, [isActive, isInitialized, isTracking, startTracking, stopTracking]);

  if (error) {
    return (
      <div className="w-full h-96 bg-red-100 border-2 border-red-500 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-800 font-semibold">Camera Error</p>
          <p className="text-red-600 text-sm">{error.message}</p>
        </div>
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center animate-pulse">
        <p className="text-gray-600 font-medium">Initializing eye tracker...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Video Container */}
      <div className="relative bg-black rounded-lg overflow-hidden shadow-lg aspect-video">
        {/* Video element - mirrored for natural viewing */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
        />

        {/* Canvas for drawing landmarks - overlaid on top and mirrored */}
        {showOverlay && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ backgroundColor: 'transparent', transform: 'scaleX(-1)' }}
          />
        )}

        {/* Fallback background while video loads */}
        {!isTracking && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center z-10">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-300 font-medium">Preparing camera...</p>
            </div>
          </div>
        )}

        {/* Status Indicator */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${isTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-500'
              }`}
          />
          <span className="text-white text-sm font-medium">
            {isTracking ? 'Tracking' : 'Ready'}
          </span>
        </div>

        {/* Iris Position Indicator Overlay */}
        {showOverlay && (
          <div className="absolute bottom-3 left-3 bg-black bg-opacity-70 px-3 py-2 rounded text-white text-xs font-mono">
            <p>Press Start to begin tracking</p>
          </div>
        )}
      </div>

      {/* Camera Instructions */}
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">📷 Camera Tips:</span> Position your face directly in
          front of the camera. Ensure adequate lighting and keep your face steady within the frame.
        </p>
      </div>
    </div>
  );
};
