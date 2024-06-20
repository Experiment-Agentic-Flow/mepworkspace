/**
 * Interface for the 'Distributionboard' data
 */

import {
  BooleanOptions, EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, NumberOptions, Phase, RegulatoryAuthority,
  SelectionOptions, CorePhase,
  ElectricalConnectionType,
  SpecificPhase
} from "../../../../../common/data-access/src/lib/common.models";

export interface DistributionBoardEntity {
  currentState?: ViewDistributionBoard | null;
  options?: DistributionBoardOptions | null;
}

export interface ViewDistributionBoard {
  id?: string;
  name?: string;
  discriminator?: string;
  description?: string;
  phase?: Phase;
  connectionType?: ElectricalConnectionType;
  hasNeutral?: boolean;
  function?: string;
  modelNo?: string;
  location?: string;
  noOfWays?: number;
  diversity?: Diversity;
}

export interface DistributionBoardOptions {
  phase?: SelectionOptions<Phase>;
  connectionType?: SelectionOptions<ElectricalConnectionType>;
  noOfWays?: NumberOptions;
  diversity?: DiversityOptions;
  circuits?: Circuit[];
}

export interface Diversity {
  diversityMode?: DiversityMode;
  lockManualDiversity?: boolean;
  lockDefinedLoads?: boolean;
  boardDiversities?: DiversityDictionary;
  demandThreshold?: DemandThreshold;
  voltageDropReserveInPercent?: number;
}

export interface Circuit {
  ways?: number;
  phase?: CorePhase;
  specificPhase?: SpecificPhase;
  circuitId?: string;
  id?: string;
  componentTypeDisplayName?: string;
  isThreePhase?: boolean;
}

export interface DiversityOptions {
  diversityMode?: SelectionOptions<DiversityMode>;
  boardDiversities?: DiversityOptionsDictionary;
  demandThreshold?: DemandThresholdOptions;
  voltageDropReserveInPercent?: NumberOptions;
  supplySecondaryV1Actual?: number;
}

export enum DiversityMode {
  Manual,
  DefineLoad
}

export interface BoardDiversity {
  manualDiversity?: number;
  loadCurrent?: number;
  powerFactor?: number;
  thirdHarmonic?: number;
}

export interface BoardDiversityOptions {
  manualDiversity?: NumberOptions;
  loadCurrent?: NumberOptions;
  powerFactor?: NumberOptions;
  thirdHarmonic?: NumberOptions;
}

export interface DemandThreshold {
  localDemandThreshold?: number;
  globalDemandThreshold?: number;
  useGlobalWarningThreshold?: boolean;
}

export interface DemandThresholdOptions {
  localDemandThreshold?: NumberOptions;
  globalDemandThreshold?: NumberOptions;
  useGlobalWarningThreshold?: BooleanOptions;
}

type DiversityDictionary = {
  [key: string]: BoardDiversity;
}

type DiversityOptionsDictionary = {
  [key: string]: BoardDiversityOptions;
}