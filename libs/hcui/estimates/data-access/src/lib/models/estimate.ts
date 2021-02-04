import { Currency } from "@hcworkspace/utils-common";
import { Region, PhysicalDrawing, DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";

export enum MeasurementSystem {
  UsScale = "US customary units (feet, inches)",
  MetricScale = "Metric (centimeters, meters)"
}

export enum LaborUnits {
  MCAALabor = "MCAA Labor",
  TrimbleLabor = "Trimble Labor",
  UKLabour = "UK Labour",
  CHLabour = "CH Labour"
}

export enum ContentLanguages {
  EnContentLanguage = "en",
  DeChContentLanguage = "de-CH",
  FrChContentLanguage = "fr-CH"
}

export type estimateStatus = 'Draft' | 'Pending' | 'Won' | 'Lost';
export type statusRecord = Record<estimateStatus, string>;
export const draft: estimateStatus = 'Draft';

export interface ContentLanguage {
  key: string;
  displayName?: string;
}

export interface Estimate {
  id: string; //uniqueid
  name: string;
  isDeleted: boolean;
  projectId: string;
  estimateid: string;   // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
  estimatorName: string;
  dueDate: Date;
  createdDate: Date;
  firstDrawingThumbUri?: string;
  firstDrawingRotation?: number;
  measurementSystem: MeasurementSystem;
  laborUnits: LaborUnits;
  priceUpdateAvailable: Boolean;
  datePriceUpdateAvailable: Date;
  physicalDrawings: PhysicalDrawing[];
  currency: Currency;
  mcaaLaborChosen: boolean;
  region: Region;
  industry: DiscriminatorIndustry;
  status: estimateStatus;
  isFinalPricingLoaded: boolean;
  contentLanguage: string;
  version?: number;
}

// this model is used to bind the data to the edit and create estimate form
export class EstimateViewModel implements Estimate {
  constructor(user: string) {
    this.name = '';
    this.estimatorName = user;
    this.laborUnits = LaborUnits.TrimbleLabor;
    this.contentLanguage = 'en';
  }

  id: string;
  name: string;
  isDeleted: boolean;
  projectId: string;
  estimateid: string;
  estimatorName: string;
  dueDate: Date;
  createdDate: Date;
  firstDrawingThumbUri?: string;
  measurementSystem: MeasurementSystem;
  laborUnits: LaborUnits;
  datePriceUpdateAvailable: Date;
  priceUpdateAvailable: Boolean;
  physicalDrawings: PhysicalDrawing[] = [];
  currency: Currency;
  mcaaLaborChosen = false;
  region: Region;
  industry: DiscriminatorIndustry;
  status: estimateStatus;
  isFinalPricingLoaded: boolean;
  contentLanguage: string;
  version?: number;
}

export class DuplicateEstimateViewModel {
  originalId: string;
  dueDate: Date;
  estimatorName: string;
  name: string; // name of the new estimate
  scheduleItems: boolean;
  systems: boolean;
  closeout: boolean;
  laborColumn: boolean;
  duplicate: boolean;
  scheduleItemsFlagSet: boolean;
  isMCaaAuthenticated: boolean;
  contentLanguage: string;
  version?: number;

  constructor(id: string, user: string, contentLanguage: string) {
    this.originalId = id;
    this.estimatorName = user;
    this.contentLanguage = contentLanguage;
    this.name = '';
    this.scheduleItems = true;
    this.systems = true;
    this.closeout = true;
    this.laborColumn = true;
  }
};

export class EstimateCard {
  id: string;
  name: string;
  createdDate: Date;
  firstDrawingThumbUri?: string;
  firstDrawingRotation?: number;
  status: estimateStatus;
  isCardClicked: boolean;
  isEstimateTransferred?: boolean;
}
