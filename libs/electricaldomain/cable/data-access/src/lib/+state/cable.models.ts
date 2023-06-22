/**
 * Interface for the 'Cable' data
 */

import { SelectionOptions } from "../../../../../common/data-access/src/lib/common.models";

export interface CableEntity {
  currentState?: ViewCable | null;
  options?: CableOptions | null;
}

export interface ViewCable {
  id?: string;
  name?: string;
  discriminator?: string;
  description?: string;
  euroClassification?: CableEuroClassification;
}

export interface CableOptions {
  euroClassification: CableEuroClassificationOptions;
}

export interface CableEuroClassification {
  euroClass: EuroClass;
  smokeProduction: SmokeProduction;
  acidity: Acidity;
  flamingDroplets: FlamingDroplets;
}

export enum EuroClass {
  Undefined,
  ClassAca,
  ClassB1ca,
  ClassB2ca,
  ClassCca,
  ClassDca,
  ClassEca
}

export enum SmokeProduction {
  Undefined,
  S1,
  S1a,
  S1b,
  S2,
  S3
}

export enum Acidity {
  Undefined,
  A1,
  A2,
  A3
}

export enum FlamingDroplets {
  Undefined,
  D0,
  D1,
  D2
}

export interface CableEuroClassificationOptions {
  euroClass: SelectionOptions<EuroClass>;
  smokeProduction: SelectionOptions<SmokeProduction>;
  acidity: SelectionOptions<Acidity>;
  flamingDroplets: SelectionOptions<FlamingDroplets>;
}