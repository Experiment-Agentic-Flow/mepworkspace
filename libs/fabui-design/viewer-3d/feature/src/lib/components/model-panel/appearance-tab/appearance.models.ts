/**
 * Appearance Tab Data Models
 *
 * Types for the 3D viewer color-by modes and legend display.
 */

/** Available color-by modes for the 3D viewer */
export type ColorByMode = 'default' | 'assemblies' | 'workPackages' | 'status';

/** A single item in the color legend */
export interface ColorLegendItem {
  name: string;
  color: string;
}
