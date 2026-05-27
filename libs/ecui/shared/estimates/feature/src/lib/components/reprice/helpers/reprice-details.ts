import { HttpErrorResponse } from '@angular/common/http';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

export class RepriceDetails {
  estimateItems: EstimateItem[];
  repricedItemIds: string[];
  selectedItemIds: string[];
  fieldNames: string[];
  libraryId: string;
  originalCLId: string;
  costCenterId: string;
  toShowSnackBar: boolean;
  itemsToUpdate: { [itemId: string]: JsonPatch };
  costTypesToAdd: { [itemId: string]: JsonPatch };
  error: HttpErrorResponse;
}
