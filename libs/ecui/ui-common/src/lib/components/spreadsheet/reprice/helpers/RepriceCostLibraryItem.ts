import { Cost, CostDto, CostLibraryItemService, Item, ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType as CostTypeVM, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostItem, EstimateItem } from '@hcworkspace/ecui/estimates/feature';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { RecalcOnChanges } from 'libs/ecui/shared/components/src/item-form-cost-row/recalc-on-changes';
import { forkJoin, Observable, Subject } from 'rxjs';
import { RepriceDetails } from './RepriceEstimateItem';

export class RepriceCostLibraryItem {
  estimateItems: EstimateItem[] = [];
  libraryId: string;
  itemRepriced: boolean = false;
  costCenterId: string;
  originalCLId: string;
  itemsToUpdate: { [itemId: string]: object[] };
  itemPatches = new JsonPatch();
  costTypes: CostTypeVM[] = [];
  repricedItemIds: string[] = [];
  selectedItemIds: string[] = [];

  constructor(public itemService: CostLibraryItemService, public costTypeService: CosttypeService) {}

  repriceCostLibraryItem(data: RepriceDetails): Observable<any> {
    this.getToRepriceCLItemDetails(data);
    let result = {} as RepriceDetails;
    const getRepricedCLItemsSubject = new Subject<RepriceDetails>();
    const getRepricedCLItemsObservable$ = getRepricedCLItemsSubject.asObservable();
    this.selectedItemIds = this.estimateItems.map((x) => {
      return x.costLibraryItemId;
    });
    this.estimateItems =
      this.libraryId !== this.originalCLId
        ? this.estimateItems.filter((x) => x.costLibraryId === this.libraryId)
        : this.estimateItems;
    const itemIds: string[] = this.estimateItems.map((x) => {
      return x.costLibraryItemId;
    });
    forkJoin({
      items: this.itemService.getItemsByIds(itemIds),
      costTypeDtos: this.costTypeService.getAllCostTypes(),
    }).subscribe(({ items, costTypeDtos }) => {
      this.costTypes = costTypeDtos.map((ctDto) => CostTypeVM.fromDto(ctDto));
      if (items) {
        for (let ei = 0; ei < this.estimateItems.length; ei++) {
          this.itemRepriced = false;
          this.itemPatches = new JsonPatch();
          const estimateItem = this.estimateItems[ei];
          let item = items.firstOrDefault((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
          if (item) {
            data.fieldNames.forEach((fieldName: string) => {
              if (EstimateItem.isCostItemFieldName(fieldName)) {
                this.costsUpdate(item, estimateItem, fieldName);
              } else if (EstimateItem.isWbsItemFieldName(fieldName)) {
                this.wbsUpdate(estimateItem, fieldName);
              } else {
                //// Header fields update
                fieldName = fieldName === "formulaName" ? "formulaId" : fieldName;
                const newValue = estimateItem.getFieldValue(fieldName);
                const oldValue = item[fieldName];
                if (oldValue !== newValue) {
                  this.itemRepriced = true;
                  this.itemPatches.replace(fieldName, newValue);
                }
              }
            });
          }
          if (this.itemRepriced) {
            if (!this.itemsToUpdate) {
              this.itemsToUpdate = {};
            }
            this.repricedItemIds.push(estimateItem.costLibraryItemId);
            this.itemsToUpdate[estimateItem.costLibraryItemId] = this.itemPatches.items;
          }
        }
      }
      (result.repricedItemIds = this.repricedItemIds),
        (result.selectedItemIds = this.selectedItemIds),
        (result.itemsToUpdate = this.itemsToUpdate);

      getRepricedCLItemsSubject.next(result);
      return getRepricedCLItemsObservable$;
    });

    return getRepricedCLItemsObservable$;
  }

  costsUpdate(clItemToUpdate: ItemDto, estimateItem: EstimateItem, fieldName: string) {
    ////TO DO
    let fields: string[] = fieldName.split('.');
    const clItemUpdateCostType: { costTypeCode: string; costItem: CostDto } = this.getCLItemCostsDetail(
      clItemToUpdate,
      fields[1],
      estimateItem
    );
    if (clItemUpdateCostType) {
      const propertyName = fields[2] === "conversionByUnit" ? FieldPath.nameof<CostItem>("conversion") : fields[2];
      const newValue = estimateItem.getFieldValue(fieldName);
      const oldValue = FieldPath.getValueFromPropertyPath(clItemUpdateCostType.costItem, propertyName);
      if (oldValue !== newValue) {
        this.itemRepriced = true;
        this.createJsonPatch(propertyName, newValue, clItemUpdateCostType);
      }
    }
    // else{
    //   this.itemPatches.add('costs.' + clItemUpdateCostType.costTypeCode + '.' + fieldName, newValue);
    // }
  }

  wbsUpdate(estimateItem: EstimateItem, fieldName: string) {
    const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
    //// TO DO after 3685 rework
    /* const wbsItem = estimateItem.getLowestWbsAssignmentFromFieldName(fieldName);
    if (wbsItem) { 
      const patchPath = "workBreakDownIds/" + wbsItem.wbsType.code.split('#')[0]; 
      if (wbsItem.isUnassignedWbsItem) 
      this.itemPatches.remove(patchPath); 
      else  
      this.itemPatches.add(patchPath, wbsItem.id);
     } */
    if (wbsFieldNameParts) {
      const wbsTypes = estimateItem.estimate.wbsHierarchies.getAll();
      const wbsType = wbsTypes.find((wt) => wt.code === wbsFieldNameParts[1]);
      if (wbsType) {
        const bottomWbsType = wbsType.wbsTypes.last();
        if (bottomWbsType) {
          //// TO DO - Check how to get wbs id;
          this.itemRepriced = true;
          const wbsId = estimateItem.getFieldValue(wbsFieldNameParts[0] + '.' + bottomWbsType.code + ".id");
          this.itemPatches.add("workBreakDownIds/" + bottomWbsType.code.split('#')[0], wbsId);
        }
      }
    }
  }

  getToRepriceCLItemDetails(data: RepriceDetails) {
    this.originalCLId = data.originalCLId;
    this.estimateItems = data.estimateItems;
    this.libraryId = data.libraryId;
    this.costCenterId = data.costCenterId;
  }

  getCLItemCostsDetail(
    item: ItemDto,
    estimateItemCostTypeCode: string,
    estimateItem: EstimateItem
  ): { costTypeCode: string; costItem: CostDto } {
    const estimateItemCostCenterId: string = this.getEstimateItemCostCenter(estimateItem, estimateItemCostTypeCode);

    if (this.libraryId === this.originalCLId || (this.costCenterId && this.costCenterId === estimateItemCostCenterId)) {
      for (const costTypeCode of Object.keys(item.costs)) {
        const itemCostTypeCode = costTypeCode.split('@')[0];
        const clItemCostCenterId: string = item.costs[costTypeCode].costCenterId;
        // const isCostCenterValid = this.validateCostCenter(3766
        //   clItemCostCenterId,
        //   estimateItemCostCenterId,
        //   itemCostTypeCode,
        //   estimateItemCostTypeCode
        // );
        if (clItemCostCenterId === estimateItemCostCenterId && itemCostTypeCode === estimateItemCostTypeCode) {
          const result = { costTypeCode: costTypeCode, costItem: item.costs[costTypeCode] };
          return result;
        }
      }
    } else if (!this.costCenterId && !estimateItemCostCenterId) {
      //} else if (!this.costCenterId) { 3766
      const cost = FieldPath.getValueFromPropertyPath(item, "costs[" + estimateItemCostTypeCode + ']');
      const result = { costTypeCode: estimateItemCostTypeCode, costItem: cost };
      return result;
    }
  }

  // validateCostCenter( 3766
  //   clItemCostCenterId: string,
  //   estimateItemCostCenterId: string,
  //   itemCostTypeCode: string,
  //   estimateItemCostTypeCode: string
  // ): boolean {
  //   if (
  //     itemCostTypeCode === estimateItemCostTypeCode &&
  //     (clItemCostCenterId === estimateItemCostCenterId || !clItemCostCenterId)
  //   ) {
  //     return true;
  //   }
  //   return false;
  // }

  getEstimateItemCostCenter(estimateItem: EstimateItem, costTypeCode: string): string {
    const sourceCostCenterId: string = estimateItem.getFieldValue("costItemsByCode." + costTypeCode + ".costCenterId");
    return sourceCostCenterId ? sourceCostCenterId : null;
  }

  createJsonPatch(fieldName: string, newValue: any, clItemUpdateCostType: { costTypeCode: string; costItem: CostDto }) {
    this.itemPatches.replace("costs." + clItemUpdateCostType.costTypeCode + '.' + fieldName, newValue);
    let costItem = Cost.fromDto(clItemUpdateCostType.costItem, [], this.costTypes, []);
    let trackableChangeUpdate = RecalcOnChanges.recalcCostItem(costItem, fieldName, newValue);
    let changes = trackableChangeUpdate.toValues;
    FieldPath.setValueFromPropertyPath(clItemUpdateCostType.costItem, fieldName, newValue); ////Setting it in local CL item costs for further recalc
    Object.keys(changes).forEach((key) => {
      const newValueRecalc = changes[key];
      this.itemPatches.replace("costs." + clItemUpdateCostType.costTypeCode + '.' + key, newValueRecalc);
    });
  }
}
