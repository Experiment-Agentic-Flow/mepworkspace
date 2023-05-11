import { BasicDetailsViewModel } from './basic-details.model';
import { SupplierDetailsViewModel } from './supplier-details.model';
import { LuckinsAttributeViewModel } from './luckins-attribute-view-model';
import { LuckinsFittingSizeViewModel } from './luckins-fitting-size-view.model';

export interface LuckinsFittingViewModel {
  basicDetails: BasicDetailsViewModel;
  componentGroup: string;
  tsiItemCode: string;
  fittingUnitsName: string;
  installType: string;
  manufacturerName: string;
  materialName: string;
  materialSchedule: string;
  sizes: LuckinsFittingSizeViewModel[];
  sizesString: string[];
  subProductName: string;
  supplierDetails: SupplierDetailsViewModel;
  attributes: LuckinsAttributeViewModel[];
}
