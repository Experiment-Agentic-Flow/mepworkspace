/**
 * Interface for the 'Load' data
 */

import { BooleanOptions, NumberOptions, Phase, Regulation, SelectionOptions } from "../../../../../common/data-access/src/lib/common.models";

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
  regulation?: Regulation;
  nonEditableProperties: string[];
  unrestrictedProperties: string[];
}

export interface LoadType {
  // Id of the load type
  id: number;

  // Identifies whether the load type is domestic lighting
  // Only applicable for certain load type ids
  isDomesticLighting: boolean;

  // Identifies the length to the first fitting in the circuit
  // Only applicable for certain load type ids
  lengthToFirstFitting: number;

  // Identifies whether the load type is installed in a location which requires an AFDD
  //  - Higher Risk Residential Buildings
  //  - Houses in Multiple Occupation
  //  - Purpose built accommodation
  //  - Care Homes
  // Only applicable for certain load type ids
  installedInLocationWhichRequiresAfdd: boolean;

  // Identifies whether the socket is identified for use with a particular item of equipment.
  // Sometimes this property is named "SocketIdentified"
  // Only applicable in non-UK regulations
  // Only applicable for certain load type ids
  socketIsForSpecificEquipment: boolean;

  // Identifies whether the socket will be used by an instructed (BA4) or skilled (BA5) and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK Amendment 2
  // Only applicable for certain load type ids
  socketUsedByInstructedOrSkilledPerson: boolean;

  // Identifies whether the socket is in use under the supervision of qualified or adequately instructed persons
  // Sometimes this property is named "SocketInstructed"
  // Only applicable in European regulations
  // Only applicable for certain load type ids
  socketUsedUnderSupervision: boolean;
  
  // Identifies whether the socket is not in a dwelling and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK (not Amendment 2), ADDC and DEWA.
  // Only applicable for certain load type ids
  socketNotInDwelling: boolean;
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
  installedInLocationWhichRequiresAfdd: BooleanOptions;
  socketIsForSpecificEquipment: BooleanOptions;
  socketUsedByInstructedOrSkilledPerson: BooleanOptions;
  socketUsedUnderSupervision: BooleanOptions;
  socketNotInDwelling: BooleanOptions;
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