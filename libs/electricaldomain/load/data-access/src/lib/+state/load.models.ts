/**
 * Interface for the 'Load' data
 */

import {
  BooleanOptions,
  EarthFaultDisconnectionTime,
  EarthFaultDisconnectionTimeOptions,
  ElectricalConnectionType,
  NumberOptions,
  Regulation,
  SelectionOptions,
} from '../../../../../common/data-access/src/lib/common.models';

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
  connectionType?: ElectricalConnectionType;
  hasNeutral?: boolean;
  loadType?: LoadType;
  loading?: Loading;
  disconnection?: EarthFaultDisconnectionTime;
  diversity?: Diversity;
  cableSizing?: CableSizing;
  voltageDrop?: VoltageDrop;
}

export interface LoadOptions {
  connectionType?: SelectionOptions<ElectricalConnectionType>;
  loadType?: LoadTypeOptions;
  loading?: LoadingOptions;
  disconnection?: EarthFaultDisconnectionTimeOptions;
  regulation?: Regulation;
  diversity?: DiversityOptions;
  truePowerOptions?: TruePowerOptions;
  cableSizing?: CableSizingOptions;
  voltageDrop?: VoltageDropOptions;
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

export interface Diversity {
  diversityFactor: number;
  isDuty: boolean;
}

export interface CableSizing {
  maxCableSize: number | null;
}

export interface VoltageDrop {
  limitPercentage: number;
  useGlobalLimit: boolean;
}

export interface LoadTypeOptions {
  // The options for the load type id.
  id: LoadTypeSelectionOptions;

  // Options to specify if the load is domestic lighting.
  isDomesticLighting: BooleanOptions;

  // Options to specify the length to first fitting.
  lengthToFirstFitting: NumberOptions;

  // Options to specify whether the load type is installed in a location which requires an AFDD
  //  - Higher Risk Residential Buildings
  //  - Houses in Multiple Occupation
  //  - Purpose built accommodation
  //  - Care Homes
  // Only applicable for certain load type ids
  installedInLocationWhichRequiresAfdd: BooleanOptions;

  // Options to specify whether the socket is identified for use with a particular item of equipment.
  // Sometimes this property is named "SocketIdentified"
  // Only applicable in non-UK regulations
  // Only applicable for certain load type ids
  socketIsForSpecificEquipment: BooleanOptions;

  // Options to specify whether the socket will be used by an instructed (BA4) or skilled (BA5) and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK Amendment 2
  // Only applicable for certain load type ids
  socketUsedByInstructedOrSkilledPerson: BooleanOptions;

  // Options to specify whether the socket is in use under the supervision of qualified or adequately instructed persons
  // Sometimes this property is named "SocketInstructed"
  // Only applicable in European regulations
  // Only applicable for certain load type ids
  socketUsedUnderSupervision: BooleanOptions;

  // Options to specify whether the socket is not in a dwelling and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK (not Amendment 2), ADDC and DEWA.
  // Only applicable for certain load type ids
  socketNotInDwelling: BooleanOptions;

  // Specify whether the "30mA RCD: Required/May not be required" message should be shown.
  show30mARcdIsRequiredMessage: boolean;

  // Specify whether 30mA RCD is required or may not be required.
  is30mARcdRequired: boolean | null;

  // Specify whether the "AFDD: Required/May not be required" message should be shown.
  showAfddIsRequiredMessage: boolean;

  // Specify whether AFDD is required or may not be required.
  isAfddRequired: boolean | null;

  //The preferred design current for the load type.
  preferredLoadCurrent: number | null;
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

export interface DiversityOptions {
  diversityFactor: NumberOptions;
  isDuty: BooleanOptions;
  calculatedDiversityFactor: number;
}

export interface TruePowerOptions extends NumberOptions {
  voltage: number;
  calculatedTruePower: number;
  phaseCount: number;
}

export interface CableSizingOptions {
  maxCableSize: SelectionOptions<number | null>;
  isConnectedToCable: boolean;
  isAutoCableSize: boolean;
  fixedCableSize: number | null;
}

export interface VoltageDropOptions {
  
  // Options specify whether to use the global voltage drop limit.
  useGlobalLimit: BooleanOptions;

  // Flag to determine whether the load is fed by a supply.
  isFedBySupply: boolean;

  //
  // "When Voltage Drop Limit type is Specific Limit" region
  //
  
  // Options to specify the voltage drop limit (when not using global value).
  limitPercentage: NumberOptions;
  
  // Options to specify the local minimum voltage.
  localMinVoltage: NumberOptions;

  // The Secondary V1 Actual of the supply.
  supplySecondaryV1Actual: number

  //
  // "When Voltage Drop Limit type is Global Limit" region
  //

  // Options specify the voltage drop limit from the global voltage drop settings.
  limitVoltDropApplied: NumberOptions;

  // Options specify the wiring system length.
  wiringSystemLength: NumberOptions;

  // Options specify the extra allowance from the global voltage drop settings.
  extraAllowance: NumberOptions;

  // Options specify the total voltage drop allowance from the global voltage drop settings.
  totalAllowance: NumberOptions;

  // Id of the supply that feeds the load.
  supplyId: string | null;

  // The voltage drop limit from the global voltage drop settings.
  limitVoltDropAppliedValue: number | null;

  // The wiring system length.
  wiringSystemLengthValue: number | null;

  // The extra allowance from the global voltage drop settings.
  extraAllowanceValue: number | null;

  // The total voltage drop allowance from the global voltage drop settings.
  totalAllowanceValue: number | null;
}

export interface CalculatedValues {
  // Specify whether 30mA RCD is required or may not be required.
  // True if 30mA RCD is required; False if 30mA RCD may not be required; Null if the value could not be calculated.
  is30mARcdRequired?: boolean | null;

  // Specify whether AFDD is required or may not be required.
  // True if AFDD is required; False if AFDD may not be required; Null if the value could not be calculated.
  isAfddRequired?: boolean | null;
}

interface LoadTypeBaseRequest {
  // The regulation.
  regulation: Regulation;

  // The id of the load type.
  loadTypeId: number;
}

// Request body that contains the information used for getting the value for Is30mARcdRequired.
export interface GetIs30mARcdRequiredRequest extends LoadTypeBaseRequest {
  // Specify if the load is domestic lighting.
  isDomesticLighting: boolean;

  // Specify whether the socket is identified for use with a particular item of equipment.
  // Sometimes this property is named "SocketIdentified"
  // Only applicable in non-UK regulations
  // Only applicable for certain load type ids
  socketIsForSpecificEquipment: boolean;

  // Specify whether the socket will be used by an instructed (BA4) or skilled (BA5) and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK Amendment 2
  // Only applicable for certain load type ids
  socketUsedByInstructedOrSkilledPerson: boolean;

  // Specify whether the socket is in use under the supervision of qualified or adequately instructed persons
  // Sometimes this property is named "SocketInstructed"
  // Only applicable in European regulations
  // Only applicable for certain load type ids
  socketUsedUnderSupervision: boolean;

  // Specify whether the socket is not in a dwelling and has a documented risk assessment
  // person and a documented risk assessment is provided.
  // Sometimes this property is named "SocketSupervised"
  // Only applicable in UK (not Amendment 2), ADDC and DEWA.
  // Only applicable for certain load type ids
  socketNotInDwelling: boolean;
}

// Request body that contains the information used for getting the value for IsAfddRequired.
export interface GetIsAfddRequiredRequest extends LoadTypeBaseRequest {
  // Specify whether the load type is installed in a location which requires an AFDD
  //  - Higher Risk Residential Buildings
  //  - Houses in Multiple Occupation
  //  - Purpose built accommodation
  //  - Care Homes
  // Only applicable for certain load type ids
  installedInLocationWhichRequiresAfdd: boolean;
}

export interface CalculateTruePowerRequest {
  // The current value (measured in A).
  current: number;

  // The power factor value.
  powerFactor: number;

  // The nominal voltage value (measured in V).
  nominalVoltage: number;

  // The connection type value.
  connectionType: ElectricalConnectionType;
}

export interface CalculateCurrentRequest {
  // The true power value (measured in W).
  truePower: number;

  // The power factor value.
  powerFactor: number;

  // The nominal voltage value (measured in V).
  nominalVoltage: number;

  // The connection type value.
  connectionType: ElectricalConnectionType;
}
