import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export function getSourceKey(
  lineItem: Pick<EstimateLineItem, 'catalog' | 'isAssembly' | 'assemblyCategory'>,
  isUkLicense: boolean
): string {
  if (lineItem.catalog === Catalog.Custom) {
    return lineItem.isAssembly ? Catalog.EstimateAssembly : 'EstimateItems';
  }
  if (lineItem.catalog === Catalog.TopazComponent && isUkLicense) {
    return Catalog.Luckins;
  }
  if (lineItem.catalog === Catalog.ItemLibrary) {
    return 'CustomLibrary';
  }
  if (lineItem.catalog === Catalog.AssemblyLibrary && lineItem.assemblyCategory === AssemblyCategory.Designation) {
    return AssemblyCategory.Designation;
  }
  return lineItem.catalog;
}
