'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { EyeTrackingData } from '@/lib/analyzer';

declare global {
  interface Window {
    FaceMesh?: any;
  }
}

interface UseEyeTrackerOptions {
  onResults?: (data: EyeTrackingData | null) => void;
  onError?: (error: Error) => void;
  maxNumFaces?: number;
  minDetectionConfidence?: number;
  minTrackingConfidence?: number;
}

export const useEyeTracker = ({
  onResults,
  onError,
  maxNumFaces = 1,
  minDetectionConfidence = 0.5,
  minTrackingConfidence = 0.5,
}: UseEyeTrackerOptions = {}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const faceMeshRef = useRef<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Extract iris landmarks from face mesh results
  const extractIrisData = useCallback((results: any): EyeTrackingData | null => {
    if (!results.faceLandmarks || results.faceLandmarks.length === 0) {
      return null;
    }

    const landmarks = results.faceLandmarks[0];

    // Iris landmarks indices (from MediaPipe Face Mesh)
    // Left iris: 468-471, Right iris: 473-476
    const leftIrisLandmarks = landmarks.slice(468, 472); // 4 points
    const rightIrisLandmarks = landmarks.slice(473, 477); // 4 points

    if (leftIrisLandmarks.length < 4 || rightIrisLandmarks.length < 4) {
      return null;
    }

    // Calculate iris center (average of 4 points)
    const leftIrisX = leftIrisLandmarks.reduce((sum: number, p: any) => sum + p.x, 0) / 4;
    const leftIrisY = leftIrisLandmarks.reduce((sum: number, p: any) => sum + p.y, 0) / 4;

    const rightIrisX = rightIrisLandmarks.reduce((sum: number, p: any) => sum + p.x, 0) / 4;
    const rightIrisY = rightIrisLandmarks.reduce((sum: number, p: any) => sum + p.y, 0) / 4;

    return {
      leftIrisX,
      leftIrisY,
      rightIrisX,
      rightIrisY,
      confidence: results.multiFaceLandmarks ? 0.9 : 0.5,
      timestamp: Date.now(),
    };
  }, []);

  // Initialize MediaPipe Face Mesh
  useEffect(() => {
    const initializeFaceMesh = async () => {
      try {
        // Dynamically import MediaPipe
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/face_mesh.js';
        script.onload = async () => {
          // Wait for MediaPipe to be available
          const FaceMesh = window.FaceMesh;

          if (!FaceMesh) {
            throw new Error('MediaPipe Face Mesh not loaded');
          }

          const faceMesh = new FaceMesh({
            locateFile: (file: string) =>
              `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${file}`,
          });

          faceMesh.setOptions({
            maxNumFaces,
            refineLandmarks: true, // Required for iris detection
            minDetectionConfidence,
            minTrackingConfidence,
          });

          // Handle results
          faceMesh.onResults((results: any) => {
            // Draw landmarks on canvas if available
            if (canvasRef.current && videoRef.current) {
              const ctx = canvasRef.current.getContext('2d');
              if (ctx) {
                ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

                // Draw iris points
                if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                  const landmarks = results.faceLandmarks[0];
                  const irisIndices = [468, 469, 470, 471, 473, 474, 475, 476];

                  irisIndices.forEach((idx: number) => {
                    const point = landmarks[idx];
                    if (point) {
                      const x = point.x * canvasRef.current!.width;
                      const y = point.y * canvasRef.current!.height;

                      ctx.fillStyle = '#FF0000';
                      ctx.beginPath();
                      ctx.arc(x, y, 3, 0, 2 * Math.PI);
                      ctx.fill();
                    }
                  });
                }
              }
            }

            // Extract and return iris data
            const irisData = extractIrisData(results);
            if (irisData && onResults) {
              onResults(irisData);
            }
          });

          faceMeshRef.current = faceMesh;
          setIsInitialized(true);
        };

        script.onerror = () => {
          const error = new Error('Failed to load MediaPipe Face Mesh');
          setError(error);
          if (onError) onError(error);
        };

        document.body.appendChild(script);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to initialize Face Mesh');
        setError(error);
        if (onError) onError(error);
      }
    };

    initializeFaceMesh();

    return () => {
      // Cleanup
      if (faceMeshRef.current) {
        faceMeshRef.current.close();
      }
    };
  }, [onResults, onError, maxNumFaces, minDetectionConfidence, minTrackingConfidence, extractIrisData]);

  // Start tracking
  const startTracking = useCallback(async () => {
    if (!isInitialized || !faceMeshRef.current || !videoRef.current) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
      });

      videoRef.current.srcObject = stream;

      // Wait for video metadata to load
      await new Promise<void>((resolve) => {
        if (videoRef.current) {
          videoRef.current.onloadedmetadata = () => {
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth;
              canvasRef.current.height = videoRef.current.videoHeight;
            }
            resolve();
          };
        }
      });

      // Start playing the video
      await videoRef.current.play();

      // Set tracking state BEFORE starting sendFrames
      setIsTracking(true);

      // Send video frames to MediaPipe
      const sendFrames = async () => {
        if (videoRef.current && faceMeshRef.current && videoRef.current.srcObject) {
          try {
            await faceMeshRef.current.send({ image: videoRef.current });
          } catch (err) {
            console.error('Error sending frame:', err);
          }
          requestAnimationFrame(sendFrames);
        }
      };

      sendFrames();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to access webcam');
      setError(error);
      if (onError) onError(error);
    }
  }, [isInitialized, onError]);

  // Stop tracking
  const stopTracking = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsTracking(false);
  }, []);

  return {
    videoRef,
    canvasRef,
    isInitialized,
    isTracking,
    error,
    startTracking,
    stopTracking,
  };
};
