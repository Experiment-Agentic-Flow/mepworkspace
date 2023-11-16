/**
 * Interface for the 'Load' data
 */

import { NumberOptions, Phase } from "../../../../../common/data-access/src/lib/common.models";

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
  loading? : Loading;
}

export interface LoadOptions {
  loadType?: LoadTypeOptions;
  loading? : LoadingOptions
}

export interface LoadType {
  id: number;
}

export interface LoadTypeOptions {
  id: LoadTypeSelectionOptions;
}

export interface LoadTypeSelectionOptions {
  availableOptions: Array<LoadTypeSelectionOption>;
}

export interface LoadTypeSelectionOption {
  value: number;
  description: string;
  available: boolean;
}

export interface LoadingOptions{
  current: NumberOptions;
  powerFactor: NumberOptions;
  thirdHarmonic: NumberOptions;
}

export interface Loading{
  current : number;
  powerFactor : number;
  thirdHarmonic : number;
}