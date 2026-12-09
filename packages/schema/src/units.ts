/** Metres per foot. All geometry is stored in metres; feet are a display unit. */
export const METRES_PER_FOOT = 0.3048;

export const feetToMetres = (ft: number): number => ft * METRES_PER_FOOT;
export const metresToFeet = (m: number): number => m / METRES_PER_FOOT;
