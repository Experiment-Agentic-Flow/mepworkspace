/**
 * Interface for the 'Distributionboard' data
 */

import {
  BooleanOptions,
  NumberOptions,
  SelectionOptions,
  ElectricalConnectionType,
  SpecificPhase,
} from '../../../../../common/data-access/src/lib/common.models';

export interface DistributionBoardEntity {
  currentState?: ViewDistributionBoard | null;
  options?: DistributionBoardOptions | null;
}

export interface ViewDistributionBoard {
  id?: string;
  name?: string;
  discriminator?: string;
  description?: string;
  connectionType?: ElectricalConnectionType;
  hasNeutral?: boolean;
  function?: string;
  modelNo?: string;
  location?: string;
  noOfWays?: number;
  diversity?: Diversity;
}

export interface DistributionBoardOptions {
  connectionType?: SelectionOptions<ElectricalConnectionType>;
  noOfWays?: NumberOptions;
  diversity?: DiversityOptions;
  circuits?: Circuit[];
}

export interface Diversity {
  diversityMode?: DiversityMode;
  lockManualDiversity?: boolean;
  lockDefinedLoads?: boolean;
  diversityBreakdownByPhase?: DiversityBreakdownByPhase;
  demandThreshold?: DemandThreshold;
  voltageDropReserveInPercent?: number;
}

export interface Circuit {
  way?: number;
  circuitId?: string;
  id?: string;
  componentTypeDisplayName?: string;
  isThreePhase?: boolean;
  specificPhase?: SpecificPhase | null;
  locationId?: string | null;
}

export interface DiversityOptions {
  diversityMode?: SelectionOptions<DiversityMode>;
  diversityBreakdownByPhase?: DiversityBreakdownByPhaseOptions;
  demandThreshold?: DemandThresholdOptions;
  voltageDropReserveInPercent?: NumberOptions;
  supplySecondaryV1Actual?: number;
}

export enum DiversityMode {
  Manual,
  DefineLoad,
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

export interface DiversityBreakdownByPhase {
  threePhaseOrSinglePhaseA?: BoardDiversity;
  singlePhaseB?: BoardDiversity;
  singlePhaseC?: BoardDiversity;
}

export interface DiversityBreakdownByPhaseOptions {
  threePhaseOrSinglePhaseA?: BoardDiversityOptions;
  singlePhaseB?: BoardDiversityOptions;
  singlePhaseC?: BoardDiversityOptions;
}

export interface DisplayableDistributionBoard extends ViewDistributionBoard {
  id?: string;
  name?: string;
  discriminator?: string;
  description?: string;
  connectionTypeDisplayName?: string;
  diversityModeDisplayName?: string;
}
