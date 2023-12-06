/**
 * Interface for the 'Load' data
 */

import { BooleanOptions, NumberOptions, Phase, SelectionOptions } from "../../../../../common/data-access/src/lib/common.models";

export interface LoadEntity {
  currentState?: ViewLoad | null;
  options?: LoadOptions | null;
  loadId?: string; // Primary ID
  projectId?: string;
  name?: string;
  applySuccess?: boolean;
  applyErrors?: Array<string>
}

export interface ViewLoad {
  id?: string | number;
  name?: string;
  discriminator?: string;
  description?: string;
  phase?: Phase;
  hasNeutral?: boolean;
  loadType?: LoadType;
  loading?: Loading;
}

export interface LoadOptions {
  phase?: SelectionOptions<Phase>;
  loadType?: LoadTypeOptions;
  loading?: LoadingOptions;
  nonEditableProperties: string[];
  unrestrictedProperties: string[];
}

export interface LoadType {
  id: number;
  isDomesticLighting: boolean;
  lengthToFirstFitting: number;
}

export interface Loading {
  current: number;
  powerFactor: number;
  thirdHarmonic: number;
}

export interface LoadTypeOptions {
  id: LoadTypeSelectionOptions;
  isDomesticLighting: BooleanOptions;
  lengthToFirstFitting: NumberOptions;
}

export interface LoadTypeSelectionOptions {
  availableOptions: Array<LoadTypeSelectionOption>;
}

export interface LoadTypeSelectionOption {
  value: number;
  description: string;
  available: boolean;
}

export interface LoadingOptions {
  current: NumberOptions;
  powerFactor: NumberOptions;
  thirdHarmonic: NumberOptions;
}