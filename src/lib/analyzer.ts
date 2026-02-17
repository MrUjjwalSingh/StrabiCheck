export interface AnalysisResult {
  isMisaligned: boolean;
  direction: 'None' | 'Exotropia (Outward)' | 'Esotropia (Inward)';
  magnitude: number;
}

export interface CalibrationData {
  leftIrisX: number;
  rightIrisX: number;
  timestamp: number;
}

export interface EyeTrackingData {
  leftIrisX: number;
  rightIrisX: number;
  leftIrisY: number;
  rightIrisY: number;
  confidence: number;
  timestamp: number;
}

/**
 * Detects refixation movements - misalignment between eyes
 * @param currentIrisX Current iris X position
 * @param baselineX Baseline iris X position (from calibration)
 * @param threshold Detection threshold (default 0.02 = 2% of screen width)
 */
export const detectRefixation = (
  currentIrisX: number,
  baselineX: number,
  threshold: number = 0.02
): AnalysisResult => {
  const deltaX = currentIrisX - baselineX;

  if (Math.abs(deltaX) > threshold) {
    return {
      isMisaligned: true,
      direction: deltaX > 0 ? 'Exotropia (Outward)' : 'Esotropia (Inward)',
      magnitude: Math.abs(deltaX),
    };
  }

  return { isMisaligned: false, direction: 'None', magnitude: 0 };
};

/**
 * Analyzes eye movement between covered and uncovered states
 * @param coveredEyeData Eye data while covered
 * @param uncoveredEyeData Eye data while uncovered
 * @param calibration Calibration baseline data
 */
export const analyzeEyeMovement = (
  coveredEyeData: EyeTrackingData[],
  uncoveredEyeData: EyeTrackingData[],
  calibration: CalibrationData
): AnalysisResult => {
  if (uncoveredEyeData.length === 0) {
    return { isMisaligned: false, direction: 'None', magnitude: 0 };
  }

  // Use the first uncovered frame to detect refixation
  const firstUncovered = uncoveredEyeData[0];
  
  // Average the iris positions from the covered state
  const avgCoveredX = coveredEyeData.length > 0
    ? coveredEyeData.reduce((sum, frame) => sum + frame.leftIrisX, 0) / coveredEyeData.length
    : calibration.leftIrisX;

  return detectRefixation(firstUncovered.leftIrisX, avgCoveredX, 0.02);
};

/**
 * Calculates misalignment magnitude as a percentage
 */
export const calculateMisalignmentPercentage = (magnitude: number): number => {
  return Math.round(magnitude * 100 * 100) / 100; // Convert to percentage
};

/**
 * Validates eye tracking data quality
 */
export const isValidTrackingData = (data: EyeTrackingData, minConfidence: number = 0.5): boolean => {
  return (
    data.confidence >= minConfidence &&
    !isNaN(data.leftIrisX) &&
    !isNaN(data.rightIrisX) &&
    !isNaN(data.leftIrisY) &&
    !isNaN(data.rightIrisY)
  );
};
