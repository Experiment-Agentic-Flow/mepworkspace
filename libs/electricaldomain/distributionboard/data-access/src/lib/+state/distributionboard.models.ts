/**
 * Interface for the 'Distributionboard' data
 */

import { BooleanOptions, EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, NumberOptions, Phase, RegulatoryAuthority, 
  SelectionOptions } from "../../../../../common/data-access/src/lib/common.models";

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
  hasNeutral?: boolean;
  function?: string;
  modelNo?: string;
  location?: string;
  noOfWays?: number;
  diversity?: Diversity;
}

export interface DistributionBoardOptions {
  phase?: SelectionOptions<Phase>;
  noOfWays?: NumberOptions;
  diversity?: DiversityOptions;
}

export interface Diversity {
  diversityMode?: DiversityMode;
  lockManualDiversity?: boolean;
  lockDefinedLoads?: boolean;
  boardDiversities?: DiversityDictionary;
}

export interface DiversityOptions {
  diversityMode?: SelectionOptions<DiversityMode>;
  boardDiversities?: DiversityOptionsDictionary;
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

type DiversityDictionary = {
  [key: string]: BoardDiversity;
}

type DiversityOptionsDictionary = {
  [key: string]: BoardDiversityOptions;
}