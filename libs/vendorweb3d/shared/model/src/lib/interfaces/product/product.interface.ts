import { ProductCore } from './product-core.interface';

export interface Product extends ProductCore {
  isFittingDataDocument: boolean;
  catalogLocation: string;
  catalogName: string;
  componentGroup: string;
  componentGroupID: number;
  discontinued: boolean;
  fittingEntryID: number;
  fittingIDNumber: string;
  fittingTypeID: number;
  fittingUnitsName: string;
  installType: string;
  installTypeID: number;
  longDescription: string;
  manufacturerAbbreviation: string;
  manufacturerID: number;
  manufProductLineID: number;
  materialID: number;
  materialSchedule: string;
  numberOfConnections: number;
  product: string;
  productDiscipline: string;
  productDisciplineID: number;
  productURL: string;
  schedule: string;
  scheduleID: number;
  shortDescription: string;
  subProductID: number;
  subProductName: string;
  sysQueLongDescription: string;
  textMatchScore: number;
  unitsName: string;
  unitsOriginID: number;
  valveClass: string;
  valveClassID: number;
}
