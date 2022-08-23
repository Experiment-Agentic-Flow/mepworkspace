import { ViewChild } from '@angular/core';
import { ConversionUnitKey, Cost, CostDto, CostItemFlags, CostLibraryItemService, Item, ItemDto, CostLibraryDto, CostCenterDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType as CostTypeVM, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CostLibrariesFacade } from '@hcworkspace/ecui/cost-library/data-access';
import { CostItem, Estimate, EstimateItem, WbsItem } from '@hcworkspace/ecui/estimates/feature';
import { ColumnInfo, DataType, FieldPath, nameof, SimpleColumnInfo } from '@hcworkspace/ecui/utils-common';
import { RecalcOnChanges } from '@hcworkspace/ecui/shared/components';
import { forkJoin, Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { BsComponentModalComponent } from '../../../modals/bs-component-modal.component/bs-component-modal.component';
import { ModalAdapter } from '../../../modals/modal-adapter';
import { selectionInfo, SourceInfo } from '../../select-dialog/selection-model';
import { SpreadsheetComponent } from '../../spreadsheet.component';
import { RepriceDetails } from './RepriceEstimateItem';
import { TranslocoService } from '@ngneat/transloco';
import { GridOptions, GridOptionsPopupComponent, RowHeight } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/grid-options-popup.component';
import { SortingColumnHeadersLogic } from '../../../sorting-column-header/sorting-column-header.component';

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
  items:ItemDto[];
  costCenterSelectionInfoList: selectionInfo[];
  private readonly _modalAdapters: ModalAdapter[];
  public getRepricedCLItemsSubject = new Subject<any>();
  public getRepricedCLItemsObservable$ = this.getRepricedCLItemsSubject.asObservable();

  public estimateItemIndexSubject = new Subject<number>();
  public estimateItemIndexObservable$ = this.estimateItemIndexSubject.asObservable();
  estimateItemIndex = 0;
  wbsOrOtherItemsRepriced = false;
  costItemsRepriced = false;
  isItemCostCenterDeleted = false;
  // @ViewChild('gridOptionsPopup') gridOptionsPopup: GridOptionsPopupComponent;
  // @ViewChild('gridOptionsModal') gridOptionsModal: BsComponentModalComponent;
  gridOptions: GridOptions = new GridOptions();
  deletedItemColumnInfos: ColumnInfo[] = [];
  deletedItemColumnHeadersLogic: SortingColumnHeadersLogic<DeletedItem>;
  
  constructor(public itemService: CostLibraryItemService, public costTypeService: CosttypeService,
    public costLibraryFacade: CostLibrariesFacade, modalAdapters: ModalAdapter[], public translation: TranslocoService) {
    this._modalAdapters = modalAdapters;
    this.deletedItemColumnHeadersLogic = new SortingColumnHeadersLogic<DeletedItem>();
  }

  repriceCostLibraryItem(data: RepriceDetails) {
    this.estimateItemIndex = 0;
    this.getToRepriceCLItemDetails(data);
    this.selectedItemIds = this.estimateItems.map((x) => {
      return x.costLibraryItemId;
    });
    this.estimateItems =
      this.libraryId !== this.originalCLId
        ? this.estimateItems.filter((x) => x.costLibraryId === this.libraryId)
        : this.estimateItems;

    if (this.costCenterId) {
      this.estimateItems = this.estimateItems.filter(item =>
        Object.values(item.costItemsByCode).firstOrDefault(costDetails => costDetails.costCenterId === this.costCenterId)
      );
    }
    const itemIds: string[] = this.estimateItems.map((x) => {
      return x.costLibraryItemId;
    });
    const libraryIds: string[] = this.estimateItems.map((x) => {
      return x.costLibraryId;
    });

    if (this.estimateItems.length === 0) {
      this.costItemsRepriced = true;
      this.wbsOrOtherItemsRepriced = true;
      this.repriceComplete();
      return;
    }

    forkJoin({
      items: this.itemService.getItemsByIds(itemIds),
      costTypeDtos: this.costTypeService.getAllCostTypes()
    }).subscribe(({ items, costTypeDtos }) => {
      this.costLibraryFacade.allCostlibraries$.pipe(take(1)).subscribe((costLibraries) => {
        this.costLibraries = costLibraries;
      });
      this.items= items;
      this.costTypes = costTypeDtos.map((ctDto) => CostTypeVM.fromDto(ctDto));
      this.costCenterSelectionInfoList = [];

      const deletedClItems = items ? this.estimateItems.filter((estItemFields)=> 
      items.findIndex(fields=>fields.id === estItemFields.costLibraryItemId) === -1) : this.estimateItems;   
      if(deletedClItems.length > 0){
       let deletedItems: DeletedItem[] =[];        
       deletedClItems.forEach(deletedClItem => {
           let deletedItem = new DeletedItem();
           deletedItem.code = deletedClItem.code;
           deletedItem.description= deletedClItem.description;
           deletedItem.costLibrary = this.costLibraries.firstOrDefault((lib)=>lib.id === deletedClItem.costLibraryId).name;
           deletedItems.push( deletedItem);
        });
        const modalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === 'gridOptionsModal');
        if (modalAdapter) {
          this.createColumnInfos();
          this.deletedItemColumnHeadersLogic.rows = deletedItems;
          const deletedData = {
            isTableData: true,
            columnInfos:this.deletedItemColumnInfos ,
            columnHeadersLogic: this.deletedItemColumnHeadersLogic
          };
        modalAdapter.init(deletedData);
        modalAdapter.show();
        modalAdapter.confirmClicked = ()=>{
          modalAdapter.hide();
          this.updateItems(data);
        }
        modalAdapter.cancelClicked=()=>{
          modalAdapter.hide();
        }
        }
      }
      else{
        this.updateItems(data);
      }



      // const wbsItemFieldNames = data.fieldNames.filter(fieldName => EstimateItem.isWbsItemFieldName(fieldName));
      // const costItemFieldNames = data.fieldNames.filter(fieldName => EstimateItem.isCostItemFieldName(fieldName));
      // const otherFieldNames = data.fieldNames.filter(fieldName => !EstimateItem.isCostItemFieldName(fieldName) && !EstimateItem.isWbsItemFieldName(fieldName));

      // if (wbsItemFieldNames.length === 0 && otherFieldNames.length === 0) {
      //   this.wbsOrOtherItemsRepriced = true;
      // }
      // if (costItemFieldNames.length === 0) {
      //   this.costItemsRepriced = true;
      // }

      // if (wbsItemFieldNames.length > 0 || otherFieldNames.length > 0) {
      //   if (items) {
      //     for (let ei = 0; ei < this.estimateItems.length; ei++) {
      //       this.itemPatches = new JsonPatch();
      //       this.itemRepriced = false;
      //       const estimateItem = this.estimateItems[ei];
      //       const item = items.firstOrDefault((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
      //       if (wbsItemFieldNames.length > 0) {
      //         wbsItemFieldNames.forEach(fieldName => {
      //           this.wbsUpdate(item, estimateItem, fieldName);
      //           this.repricedCLItems(this.itemRepriced, estimateItem);
      //         })
      //       }
      //       if (otherFieldNames.length > 0) {
      //         otherFieldNames.forEach(fieldName => {
      //           fieldName = fieldName === "formulaName" ? "formulaId" : fieldName;
      //           const newValue = estimateItem.getFieldValue(fieldName);
      //           const oldValue = item[fieldName];
      //           if (oldValue !== newValue) {
      //             this.itemRepriced = true;
      //             this.itemPatches.replace(fieldName, newValue);
      //           }
      //           this.repricedCLItems(this.itemRepriced, estimateItem);
      //         });
      //       }
      //       if (ei === this.estimateItems.length - 1) {
      //         this.wbsOrOtherItemsRepriced = true;
      //         this.repriceComplete();
      //       }
      //     }
      //   }
      // }
      // this.estimateItemIndexObservable$.subscribe((index) => {
      //   if (this.estimateItems && this.estimateItems[index]) {
      //     this.itemPatches = new JsonPatch();
      //     const estimateItem = this.estimateItems[index];
      //     const item = items.firstOrDefault((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
      //     this.checkClItemCostTypeForUpdate(item, estimateItem, costItemFieldNames);
      //   }
      // });
      // if (costItemFieldNames.length > 0) {
      //   if (items) {
      //     this.estimateItemIndexSubject.next(this.estimateItemIndex);
      //   }
      // }
    });
  }

  updateItems(data:RepriceDetails){

    const wbsItemFieldNames = data.fieldNames.filter(fieldName => EstimateItem.isWbsItemFieldName(fieldName));
    const costItemFieldNames = data.fieldNames.filter(fieldName => EstimateItem.isCostItemFieldName(fieldName));
    const otherFieldNames = data.fieldNames.filter(fieldName => !EstimateItem.isCostItemFieldName(fieldName) && !EstimateItem.isWbsItemFieldName(fieldName));

    if (wbsItemFieldNames.length === 0 && otherFieldNames.length === 0) {
      this.wbsOrOtherItemsRepriced = true;
    }
    if (costItemFieldNames.length === 0) {
      this.costItemsRepriced = true;
    }

    if (wbsItemFieldNames.length > 0 || otherFieldNames.length > 0) {
      if (this.items) {
        for (let ei = 0; ei < this.estimateItems.length; ei++) {
          this.itemPatches = new JsonPatch();
          this.itemRepriced = false;
          const estimateItem = this.estimateItems[ei];
          const item = this.items.firstOrDefault((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
          if(item){
          if (wbsItemFieldNames.length > 0) {
            wbsItemFieldNames.forEach(fieldName => {
              this.wbsUpdate(item, estimateItem, fieldName);
              this.repricedCLItems(this.itemRepriced, estimateItem);
            })
          }
          if (otherFieldNames.length > 0) {
            otherFieldNames.forEach(fieldName => {
              fieldName = fieldName === "formulaName" ? "formulaId" : fieldName;
              const newValue = estimateItem.getFieldValue(fieldName);
              const oldValue = item[fieldName];
              if (oldValue !== newValue) {
                this.itemRepriced = true;
                this.itemPatches.replace(fieldName, newValue);
              }
              this.repricedCLItems(this.itemRepriced, estimateItem);
            });
          }}
          if (ei === this.estimateItems.length - 1) {
            this.wbsOrOtherItemsRepriced = true;
            this.repriceComplete();
          }
        
        }
      }
    }
    this.estimateItemIndexObservable$.subscribe((index) => {
      if (this.estimateItems && this.estimateItems[index]) {
        this.itemPatches = new JsonPatch();
        const estimateItem = this.estimateItems[index];
        const item = this.items.firstOrDefault((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
        this.checkClItemCostTypeForUpdate(item, estimateItem, costItemFieldNames);
      }
    });
    if (costItemFieldNames.length > 0) {
      if (this.items) {
        this.estimateItemIndexSubject.next(this.estimateItemIndex);
      }
    }
  }

  checkClItemCostTypeForUpdate(clItemToUpdate: ItemDto, estimateItem: EstimateItem, costItemFieldNames: string[]) {

    const fields: string[] = costItemFieldNames[0].split('.');
    this.costTypesPatches = new JsonPatch();
    this.isItemCostCenterDeleted = false;
    const clItemUpdateCostType: { costTypeCode: string; costItem: CostDto } = this.getCLItemCostsDetail(
      clItemToUpdate,
      fields[1],
      estimateItem
    );
    if (!clItemUpdateCostType) {
      const costCenterSelectionInfo = this.costCenterSelectionInfoList.find(entry => entry.sourceId === clItemToUpdate.libraryId);
      if (costCenterSelectionInfo && costCenterSelectionInfo.selectedId && costCenterSelectionInfo.applyForAll) {
        const updatedEstimateItem = this.updateEstimateItemCostCenter(estimateItem, fields[1], costCenterSelectionInfo?.selectedId);
        costItemFieldNames.forEach(fieldName => {
          this.costsUpdate(clItemToUpdate, updatedEstimateItem, fieldName);
        });
        this.repricedCLItems(this.itemRepriced, estimateItem);
        this.getNextEstimateItem();
      }
      else {
        this.promptUserForAlternateCostCenter(clItemToUpdate, estimateItem, costItemFieldNames);
      }
    }
    else {
      costItemFieldNames.forEach(fieldName => {
        this.costsUpdate(clItemToUpdate, estimateItem, fieldName);
      });
      
      this.repricedCLItems(this.itemRepriced, estimateItem);
      this.getNextEstimateItem();
    }
  }

  promptUserForAlternateCostCenter(clItemToUpdate: ItemDto, estimateItem, costItemFieldNames: string[]) {

    const costLibrary = this.costLibraries.find(cl => cl.id === clItemToUpdate.libraryId);
    const sourceInfo: SourceInfo = { sourceId: costLibrary?.id, sourceName: costLibrary?.name, itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary?.costCenters }], sourceItemCode: estimateItem.code, sourceItemDescription: estimateItem.description };
    const data = {
      sourceInfo: sourceInfo,
      translationKeyPath: "estimates.estimate.chooseCostCenterPopup.",
      popupMessage: this.translation.translate<string>("estimates.estimate.chooseCostCenterPopup.chooseCostCenterDescription", { costLibrary: "<b>" + sourceInfo.sourceName + "</b>" })
    };
    const modalAdapter = this._modalAdapters?.firstOrDefault((ma) => ma.id === 'selectModal');
    if (modalAdapter) {
      modalAdapter.confirmClicked = (selectionInfo: selectionInfo[]) => {
        this.costCenterSelectionInfoList.push(selectionInfo[0]);
        costItemFieldNames.forEach(fieldName => {
          const fields: string[] = fieldName.split('.');
          if (this.isItemCostCenterDeleted) {
            const updatedEstimateItem = this.updateEstimateItemCostCenter(estimateItem, fields[1], selectionInfo[0]?.selectedId);
            estimateItem = updatedEstimateItem;
            this.costsUpdate(clItemToUpdate, updatedEstimateItem, fieldName);
          } else {
            FieldPath.setValueFromPropertyPath(estimateItem, "costItemsByCode." + fields[1] + ".costCenterId", selectionInfo[0]?.selectedId);
            this.costsUpdate(clItemToUpdate, estimateItem, fieldName);
          }
          modalAdapter.hide();
        });
        this.repricedCLItems(this.itemRepriced, estimateItem);
        this.getNextEstimateItem();
      };
      modalAdapter.cancelClicked = () => {
        this.itemRepriced = false;
        this.repricedCLItems(this.itemRepriced, estimateItem);
        this.getNextEstimateItem();
      };
      modalAdapter.init(data);
      modalAdapter.show();
    }
  }

  getNextEstimateItem() {
    this.estimateItemIndex++;
    if (this.estimateItemIndex === this.estimateItems.length) {
      this.costItemsRepriced = true;
      this.repriceComplete();
    }
    else {
      this.estimateItemIndexSubject.next(this.estimateItemIndex);
    }
  }

  updateEstimateItemCostCenter(estimateItem: EstimateItem, field: string, selectedCostCenterId: string): EstimateItem {
    const updatedEstimateItem = new EstimateItem(estimateItem.estimate, estimateItem.id);
    estimateItem.clone(updatedEstimateItem);
    FieldPath.setValueFromPropertyPath(updatedEstimateItem, "costItemsByCode." + field + ".costCenterId", selectedCostCenterId);
    estimateItem = updatedEstimateItem;
    return updatedEstimateItem;
  }

  costsUpdate(clItemToUpdate: ItemDto, estimateItem: EstimateItem, fieldName: string) {
    const fields: string[] = fieldName.split('.');
    const clItemUpdateCostType = this.getCLItemCostsDetail(clItemToUpdate, fields[1], estimateItem);

    const updateFieldDetail = this.updateFieldDetail(fields[2], fieldName, estimateItem);
    const propertyName = updateFieldDetail.propertyName;
    let newValue: any;
    newValue = updateFieldDetail.value;
    const estimateItemCostTypeId = estimateItem.costItemsByCode[fields[1]]?.costTypeId;
    const oldValue = FieldPath.getValueFromPropertyPath(clItemUpdateCostType?.costItem, propertyName);
    if (!newValue) {
      newValue = 0;
    }
    if (oldValue !== newValue) {
      this.itemRepriced = true;
      this.createJsonPatch(propertyName, newValue, clItemUpdateCostType, estimateItemCostTypeId);
    }
  }

  repricedCLItems(itemRepriced, estimateItem) {
    if (itemRepriced) {
      if (!this.itemsToUpdate) {
        this.itemsToUpdate = {};
      }
      if (this.repricedItemIds.indexOf(estimateItem.costLibraryItemId) === -1) {
        this.repricedItemIds.push(estimateItem.costLibraryItemId);
      }
      if (this.itemsToUpdate[estimateItem.costLibraryItemId]) {
        this.itemsToUpdate[estimateItem.costLibraryItemId].push(...this.itemPatches.items);
      }
      else {
        this.itemsToUpdate[estimateItem.costLibraryItemId] = this.itemPatches.items;
      }
      if (this.costTypesToAdd) this.costTypesToAdd[estimateItem.costLibraryItemId] = this.costTypesPatches.items;
    }
  }

  repriceComplete() {

    if (this.costItemsRepriced && this.wbsOrOtherItemsRepriced) {
      let result = {} as RepriceDetails;

      result.repricedItemIds = this.repricedItemIds;
      result.selectedItemIds = this.selectedItemIds;
      result.itemsToUpdate = this.itemsToUpdate;
      result.costTypesToAdd = this.costTypesToAdd;

      this.getRepricedCLItemsSubject.next(result);
    }
  }

  updateFieldDetail(toUpdatefield: string, fieldName: string, estimateItem: EstimateItem): { propertyName: string; value: string } {
    let result = { propertyName: "", value: "" }
    let propertyName = toUpdatefield;
    let newValue = estimateItem.getFieldValue(fieldName);
    if (toUpdatefield === "conversionByUnit") {
      propertyName = FieldPath.nameof<CostItem>("conversion");
    }
    else if (toUpdatefield === "conversionUnit") {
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
        const patchPath = "workBreakDownIds/" + estimateWbsItem.wbsType.code;
        this.itemRepriced = true;
        if (estimateWbsItem.isUnassignedWbsItem)
          this.itemPatches.remove(patchPath);
        else
          this.itemPatches.add(patchPath, estimateWbsItem.id);
      }
    }
  }

  getCLItemWbsDetail(item: ItemDto, estimateItem: EstimateItem, fieldName: string): WbsItem {
    const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
    let wbsItem: WbsItem;
    if (wbsFieldNameParts) {
      const wbsTypes = estimateItem.estimate.wbsTypes.getAll();
      const wbsType = wbsTypes.find((wt) => wt.code === wbsFieldNameParts[1]);
      if (wbsType) {
        const bottomWbsType = wbsType.wbsHierarchy.wbsTypes.last();
        const wbsItemId = item.workBreakDownIds[bottomWbsType.code];
        wbsItem = estimateItem.estimate.wbsItems.getById(wbsItemId);
      }
    }
    return wbsItem;
  }

  getToRepriceCLItemDetails(data: RepriceDetails) {
    this.originalCLId = data.originalCLId;
    this.estimateItems = data.estimateItems;
    this.libraryId = data.libraryId;
    this.costCenterId = data?.costCenterId;
  }

  getCLItemCostsDetail(
    item: ItemDto,
    estimateItemCostTypeCode: string,
    estimateItem: EstimateItem
  ): { costTypeCode: string; costItem: CostDto } {
    const estimateItemCostCenterId: string = this.getEstimateItemCostCenter(estimateItem, estimateItemCostTypeCode);
    const costLibrary = this.costLibraries.find(cl => cl.id === item.libraryId);
    /// TO check if cost type exists in item.
    const isCostCenterValid = this.validateCostCenter(//3766
      estimateItemCostCenterId,
    );

    let costTypeCodes: string[] = [];
    let result: { costTypeCode: string; costItem: CostDto; };
    const estimateItemCostType = estimateItem.costItemsByCode[estimateItemCostTypeCode];
    if (isCostCenterValid) {
      //// To fetch only the required cost center types
      costTypeCodes = Object.entries(item.costs)
        .filter(
          ([costTypeCode, costDetail]) => !costDetail?.costCenterId || costDetail?.costCenterId === estimateItemCostCenterId
        )
        .map(([costTypeCode]) => costTypeCode);
    }
    const costCenterId: string = estimateItemCostCenterId !== null ? estimateItemCostCenterId : Object.values(estimateItem.costItemsByCode).firstOrDefault(costDetails => costDetails?.costCenterId !== null)?.costCenterId;
    let costCenterAvailble: CostCenterDto;
    if (costCenterId) 
      costCenterAvailble = costLibrary?.costCenters.find(cc => cc.id === costCenterId);

    if (costCenterId && !costCenterAvailble) {
      this.isItemCostCenterDeleted = true;
    }

    if (costTypeCodes.length > 0 || Object.keys(item.costs).length === 0 || costCenterAvailble) {
      //// To fetch only the required cost type
      const costTypeCodeToUpdate = costTypeCodes.firstOrDefault(
        (costTypeCode) => costTypeCode.split('@')[0] === estimateItemCostTypeCode
      );

      if (costCenterAvailble) 
        estimateItemCostTypeCode = estimateItemCostTypeCode + '@' + costCenterAvailble.name;

      const costTypeToUpdate = item.costs[estimateItemCostTypeCode];
      if (costTypeToUpdate && costTypeToUpdate.costTypeId) {
        ////update existing cost type
        result = { costTypeCode: estimateItemCostTypeCode, costItem: item.costs[estimateItemCostTypeCode] };
      } else if ((estimateItemCostType && costCenterAvailble) || (costTypeToUpdate && costTypeToUpdate?.costTypeId.trim().length === 0)) {
        //// Add new cost Type
        this.addCostType(estimateItemCostType?.costTypeId, costLibrary?.costCenters);
        result = { costTypeCode: estimateItemCostTypeCode, costItem: item.costs[costTypeCodeToUpdate] };
      }
    }

    if (!costCenterId) {
      result = undefined;
    }
    return result;
  }

  validateCostCenter(estimateItemCostCenterId: string): boolean {
    //// Need to check for simplification. 
    if (estimateItemCostCenterId && this.costCenterId) {
      return estimateItemCostCenterId === this.costCenterId;
    } else if (estimateItemCostCenterId && !this.costCenterId) {
      return true;
    } else if (!estimateItemCostCenterId && this.costCenterId) {
      return false;
    } else if (!estimateItemCostCenterId && !this.costCenterId) {
      return true;
    }
    return false;
  }

  getEstimateItemCostCenter(estimateItem: EstimateItem, costTypeCode: string): string {
    //const sourceCostCenterId: string = Object.values(estimateItem.costItemsByCode).firstOrDefault(costDetails=>costDetails.costCenterId!== null).costCenterId;

    const sourceCostCenterId: string = estimateItem.getFieldValue("costItemsByCode." + costTypeCode + ".costCenterId");
    return sourceCostCenterId ? sourceCostCenterId : null;
  }

  createJsonPatch(fieldName: string, newValue: any, clItemUpdateCostType: { costTypeCode: string; costItem: CostDto }, estimateItemCostTypeId: string) {
    this.itemPatches.replace("costs." + clItemUpdateCostType?.costTypeCode + '.' + fieldName, newValue);

    if (clItemUpdateCostType && clItemUpdateCostType?.costItem) {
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

  addCostType(costTypeId: string, costCenter?: CostCenterDto[]) {
    const costTypeToAdd = this.costTypes.firstOrDefault(x => x.id === costTypeId);
    if (costTypeToAdd) {
      if (costCenter?.length > 0) {
        costCenter.forEach(costCenter => {
          this.composeCostPath(costTypeToAdd, costCenter);
        })
      }
      else {
        this.composeCostPath(costTypeToAdd);
      }
    }

    if (!this.costTypesToAdd) {//// New cost type to add exist
      this.costTypesToAdd = {};
    }
  }

  composeCostPath(costTypeToAdd: CostTypeVM, costCenter?: CostCenterDto) {
    const costs = {};
    const costPath = CostTypeVM.composeCostPath(costTypeToAdd, costCenter);
    costs[nameof<CostDto>("costTypeId")] = costTypeToAdd.id;
    if (costCenter) {
      costs[nameof<CostDto>("costCenterId")] = costCenter.id;
    }
    this.costTypesPatches.add(costPath, costs);
  }

  
  createColumnInfos() {

    this.deletedItemColumnInfos = [
      this.createColumnInfo(FieldPath.nameof<DeletedItem>("code"), "Code", 160, DataType.String),
      this.createColumnInfo(FieldPath.nameof<DeletedItem>("description"), "Description", 320, DataType.String),
      this.createColumnInfo(FieldPath.nameof<DeletedItem>("costLibrary"), "Cost Library", 320, DataType.String)
 ];
  }
  private createColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    format?: string,
    valueToTextMap?: any,
    displayAsIcon?: boolean
  ): ColumnInfo {
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, format);

    columnInfo.label = label;
    columnInfo.valueToTextMap = valueToTextMap;
    columnInfo.displayAsIcon = displayAsIcon;

    return columnInfo;
  }


}
export class DeletedItem{
  code:string;
  description: string;
  costLibrary: string;
  
}
