/**
 * Appearance Tab Data Models
 *
 * Types for the 3D viewer color-by modes, legend display,
 * tags, measurements and transparency settings.
 */

/** Re-export the canonical ColorByMode from the data-access layer */
export type { ColorByMode } from '@hcworkspace/fabui-design/shared/data-access';

/** A single item in the color legend */
export interface ColorLegendItem {
  name: string;
  color: string;
}

/** Settings for auto-generated 3D labels/tags */
export interface TagsSettings {
  showAssemblyName: boolean;
  showWorkPackage: boolean;
  showPartNumber: boolean;
}

/** Default tags settings — all off */
export const DEFAULT_TAGS_SETTINGS: TagsSettings = {
  showAssemblyName: false,
  showWorkPackage: false,
  showPartNumber: false,
};

/** Settings for auto-generated measurements */
export interface MeasurementsSettings {
  showMeasurements: boolean;
}

/** Default measurements settings */
export const DEFAULT_MEASUREMENTS_SETTINGS: MeasurementsSettings = {
  showMeasurements: false,
};

/** Settings for element transparency / ghosting */
export interface TransparencySettings {
  ghostUnassigned: boolean;
  /** Opacity for ghosted elements (0–100, where 100 = fully opaque) */
  ghostOpacity: number;
}

/** Default transparency settings */
export const DEFAULT_TRANSPARENCY_SETTINGS: TransparencySettings = {
  ghostUnassigned: false,
  ghostOpacity: 20,
};

/** Info about a selected element's membership in assemblies/work packages */
export interface SelectionMembershipInfo {
  assemblyName: string | null;
  assemblyColor: string | null;
  workPackageName: string | null;
  workPackageColor: string | null;
}
