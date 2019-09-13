import { FittingSizeViewModel } from '@hcworkspace/persist';
import { BasicDetailsViewModel } from './basic-details.model';
import { SupplierDetailsViewModel } from './supplier-details.model';
import { LuckinsAttributeViewModel } from './luckins-attribute-view-model';

export interface LuckinsFittingViewModel {
  basicDetails: BasicDetailsViewModel;
  componentGroup: string;
  tSIItemCode: string;
  fittingUnitsName: string;
  installType: string;
  manufacturerName: string;
  materialName: string;
  materialSchedule: string;
  sizes: FittingSizeViewModel[];
  sizesString: string[];
  subProductName: string;
  supplierDetails: SupplierDetailsViewModel;
  attributes: LuckinsAttributeViewModel[];
}
