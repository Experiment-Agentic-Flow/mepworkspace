/**
 * Interface for the 'Load' data
 */
import { BooleanOptions, NumberOptions, SelectionOptions, Phase, RegulatoryAuthority } from "../../../../../common/data-access/src/lib/common.models";
export interface LoadEntity {
  options? : LoadOptions|null;
  currentState? : ViewLoad | null; 
  loadId?: string; // Primary ID
  projectId?: string;
  name?: string;
  applySuccess?: boolean;
  applyErrors?: Array<string>
}

export interface LoadOptions{
  // Loading : LoadingEntity
}

export interface ViewLoad{
  id: string | number;
  name: string;
  discriminator?: string;
  description?: string;
  phase?: Phase;
  hasNeutral : boolean;
}

// export interface LoadingEntity {
//   Current?: string; // Primary ID
//   ThirdHarmonic?: string;
//   PowerFactor?: string;
// }
