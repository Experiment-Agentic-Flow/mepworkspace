import { BuildingDataSizeViewModel } from './building-data-size-view.model';

export class BuildingDataItemDetailsViewModel {
  manufacturerName: string;
  fittingEntryID: string;
  fittingUnitsName: string;
  installType: string;
  longDescription: string;
  materialSchedule: string;
  shortDescription: string;
  materialName: string;
  sizes: BuildingDataSizeViewModel[];
  product: string;
  componentGroup: string;
  subProductName: string;
}
