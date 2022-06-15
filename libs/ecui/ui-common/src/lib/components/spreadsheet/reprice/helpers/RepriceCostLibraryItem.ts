import { ConversionUnitKey,Cost, CostDto, CostItemFlags,CostLibraryItemService, Item, ItemDto, CostLibraryDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType as CostTypeVM, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibrariesFacade } from '@hcworkspace/ecui/cost-library/data-access';
import { CostItem, EstimateItem } from '@hcworkspace/ecui/estimates/feature';
import { FieldPath, nameof } from '@hcworkspace/ecui/utils-common';
import { RecalcOnChanges } from 'libs/ecui/shared/components/src/item-form-cost-row/recalc-on-changes';
import { forkJoin, Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { RepriceDetails } from './RepriceEstimateItem';
import { WbsItem } from 'libs/ecui/twineui/estimates/feature/src/lib/data/wbs-hierarchy-type-item';

export class RepriceCostLibraryItem {
  estimateItems: EstimateItem[] = [];
  libraryId: string;
  itemRepriced: boolean = false;
  costCenterId: string;
  originalCLId: string;
  itemsToUpdate: { [itemId: string]: object[] };
  itemPatches = new JsonPatch();
  costTypesPatches = new JsonPatch();
  costTypesToAdd: { [itemId: string]: object[] };
  costTypes: CostTypeVM[] = [];
  repricedItemIds: string[] = [];
  selectedItemIds: string[] = [];
  costLibraries: CostLibraryDto[] = [];

  constructor(public itemService: CostLibraryItemService, public costTypeService: CosttypeService,
    public costLibraryFacade: CostLibrariesFacade) {}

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
    const libraryIds: string[] = this.estimateItems.map((x) => {
      return x.costLibraryId;
    });

    forkJoin({
      items: this.itemService.getItemsByIds(itemIds),
      costTypeDtos: this.costTypeService.getAllCostTypes()
    }).subscribe(({ items, costTypeDtos }) => {
      this.costLibraryFacade.allCostlibraries$.pipe(take(1)).subscribe((costLibraries) => {
        this.costLibraries = costLibraries;
      });
    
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
                this.wbsUpdate(item, estimateItem, fieldName);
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
            if(this.costTypesToAdd) this.costTypesToAdd[estimateItem.costLibraryItemId] = this.costTypesPatches.items;
          }
        }
      }  
        (result.repricedItemIds = this.repricedItemIds),
        (result.selectedItemIds = this.selectedItemIds),
        (result.itemsToUpdate = this.itemsToUpdate);
        result.costTypesToAdd = this.costTypesToAdd;

      //// Service call create cost records  
      // this.itemService.updateItemsByIds(result.costTypesToAdd).subscribe((items) => {
      //   getRepricedCLItemsSubject.next(result);
      // });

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
      const updateFieldDetail  = this.updateFieldDetail(fields[2],fieldName,estimateItem);
      const propertyName = updateFieldDetail.propertyName;
      let newValue: any;
      newValue = updateFieldDetail.value;
      const estimateItemCostTypeId =  estimateItem.costItemsByCode[fields[1]]?.costTypeId;
      const oldValue = FieldPath.getValueFromPropertyPath(clItemUpdateCostType.costItem, propertyName);
      if(!newValue) 
         newValue = 0;

      if (oldValue !== newValue) {
        this.itemRepriced = true;
        this.createJsonPatch(propertyName, newValue, clItemUpdateCostType,estimateItemCostTypeId);
      }
    }
    // else{
    //   this.itemPatches.add('costs.' + clItemUpdateCostType.costTypeCode + '.' + fieldName, newValue);
    // }
  }

  updateFieldDetail(toUpdatefield: string, fieldName: string, estimateItem: EstimateItem): { propertyName: string; value: string } {
    let result = { propertyName: "", value: "" }
    let propertyName = toUpdatefield;
    let newValue = estimateItem.getFieldValue(fieldName);
    if(toUpdatefield === "conversionByUnit"){
     propertyName = FieldPath.nameof<CostItem>("conversion");
    } 
    else if(toUpdatefield === "conversionUnit"){
      propertyName = FieldPath.nameof<CostItem>("flags");
      newValue = newValue == ConversionUnitKey.TimePerQty ? CostItemFlags.None : CostItemFlags.showConversionInverted;
    }
    result.propertyName = propertyName;
    result.value = newValue;
    return result;
  }

  wbsUpdate(item: ItemDto, estimateItem: EstimateItem, fieldName: string) {

    let estimateWbsItem = estimateItem.getLowestWbsAssignmentFromFieldName(fieldName);
    if (estimateWbsItem?.code === '') {
      estimateWbsItem = undefined;
    }
    const clWbsItem = this.getCLItemWbsDetail(item, estimateItem, fieldName);
    if (estimateWbsItem && clWbsItem?.code !== estimateWbsItem?.code) {
      const costLibrary = this.costLibraries.find(cl => cl.id === item.libraryId);
      const isWbsLinkedToCL = costLibrary.workBreakdownTypeIds.find(id => id === estimateWbsItem.wbsType.wbsHierarchyId)?.length > 0;
      if (isWbsLinkedToCL) {
        const patchPath = "workBreakDownIds/" + estimateWbsItem.wbsType.code.split('#')[0];
        this.itemRepriced = true;
        if (estimateWbsItem.isUnassignedWbsItem)
          this.itemPatches.remove(patchPath);
        else
          this.itemPatches.add(patchPath, estimateWbsItem.id);
      }
    }

  }

  getCLItemWbsDetail(item : ItemDto, estimateItem: EstimateItem, fieldName: string): WbsItem{
    const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
    let wbsItem: WbsItem;
    if (wbsFieldNameParts) {
      const wbsTypes = estimateItem.estimate.wbsTypes.getAll();
      const wbsType = wbsTypes.find((wt) => wt.code === wbsFieldNameParts[1]);
      if (wbsType) {
        const bottomWbsType = wbsType.wbsHierarchy.wbsTypes.last();
        const wbsItemId = item.workBreakDownIds[bottomWbsType.code.split('#')[0]];
        wbsItem = estimateItem.estimate.wbsItems.getById(wbsItemId);
      }
    }
    return wbsItem;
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
     /// TO check if cost type exists in item.
     const isCostCenterValid = this.validateCostCenter(//3766
     estimateItemCostCenterId,
   );

   let costTypeCodes:  string[]=[];
   let result:{ costTypeCode: string; costItem: CostDto; };
   let estimateItemCostType = estimateItem.costItemsByCode[estimateItemCostTypeCode];
  if (isCostCenterValid) {
    //// To fetch only the required cost center types
    costTypeCodes = Object.entries(item.costs)
      .filter(
        ([costTypeCode, costDetail]) => !costDetail.costCenterId || costDetail.costCenterId === estimateItemCostCenterId
      )
      .map(([costTypeCode]) => costTypeCode);
  }
  if (costTypeCodes.length > 0 || Object.keys(item.costs).length == 0) {
    //// To fetch only the required cost type
    let costTypeCodeToUpdate = costTypeCodes.firstOrDefault(
      (costTypeCode) => costTypeCode.split('@')[0] === estimateItemCostTypeCode
    );
    if (costTypeCodeToUpdate) {
      ////update existing cost type
      result = { costTypeCode: costTypeCodeToUpdate, costItem: item.costs[costTypeCodeToUpdate] };
    } else if (estimateItemCostType) {
      //// Add new cost Type
      this.addCostType(estimateItemCostType.costTypeId);
      result = { costTypeCode: estimateItemCostTypeCode, costItem: item.costs[costTypeCodeToUpdate] };
    }
  } 
    return result;
  }

  validateCostCenter( estimateItemCostCenterId: string ): boolean { 
    //// Need to check for simplification. 
    if(estimateItemCostCenterId && this.costCenterId) {
      return estimateItemCostCenterId=== this.costCenterId;
    } else if(estimateItemCostCenterId && !this.costCenterId){
      return true;
    }else if(!estimateItemCostCenterId && this.costCenterId){
      return false;
    }else if(!estimateItemCostCenterId && !this.costCenterId){
      return true;
    }
    return false;
  }

  getEstimateItemCostCenter(estimateItem: EstimateItem, costTypeCode: string): string {
    //const sourceCostCenterId: string = Object.values(estimateItem.costItemsByCode).firstOrDefault(costDetails=>costDetails.costCenterId!== null).costCenterId;

    const sourceCostCenterId: string = estimateItem.getFieldValue("costItemsByCode." + costTypeCode + ".costCenterId");
    return sourceCostCenterId ? sourceCostCenterId : null;
  }

  createJsonPatch(fieldName: string, newValue: any, clItemUpdateCostType: { costTypeCode: string; costItem: CostDto }, estimateItemCostTypeId : string) {
    this.itemPatches.replace("costs." + clItemUpdateCostType.costTypeCode + '.' + fieldName, newValue);
  
    if(clItemUpdateCostType.costItem){
      if (!clItemUpdateCostType.costItem.costTypeId) {
        //// if cost type has been removed from CL item earlier , cost type id will be null
        this.itemPatches.replace(
          "costs." + clItemUpdateCostType.costTypeCode + '.' + nameof<CostDto>("costTypeId"),
          estimateItemCostTypeId
        );
      }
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

  addCostType(costTypeId:string){
    let costTypeToAdd = this.costTypes.firstOrDefault(x=>x.id === costTypeId);
    const costPath = CostTypeVM.composeCostPath(costTypeToAdd);
    const costs = {};
    if (costTypeToAdd) costs[nameof<CostDto>("costTypeId")] = costTypeToAdd.id;
    this.costTypesPatches.add(costPath, costs);
    if (!this.costTypesToAdd) {//// New cost type to add exist
     this.costTypesToAdd = {};
   }
  }
}
