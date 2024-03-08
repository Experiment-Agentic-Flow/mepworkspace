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

export interface Diversity{
  diversityMode?: DiversityMode;
 }

 export interface DiversityOptions{
  diversityMode?: SelectionOptions<DiversityMode>;
 }
 
 export enum DiversityMode{
   Manual,
   DefineLoad
 }