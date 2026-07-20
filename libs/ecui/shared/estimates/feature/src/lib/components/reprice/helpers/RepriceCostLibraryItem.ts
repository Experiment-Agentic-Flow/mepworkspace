import {
  Cost,
  CostDto,
  CostLibraryItemService,
  ItemDto,
  CostLibraryDto,
  CostCenterDto,
  CostLibrary,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  ConversionUnitKey,
  CostItemFlags,
  CostType,
  CostTypeDto,
  CostType as CostTypeVM,
} from '@hcworkspace/ecui/shared/cost-types/model';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostItem } from '../../../data/cost-item';
import { Estimate } from '../../../data/estimate';
import { EstimateItem } from '../../../data/estimate-item';
import { WbsItem } from '../../../data/WbsItem';
import { FieldPath, nameof } from '@hcworkspace/ecui/utils-common';
import { ColumnInfo, DataType, SimpleColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { RecalcOnChanges } from '@hcworkspace/ecui/shared/components';
import { ReplaySubject, Subject, take } from 'rxjs';
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { selectionInfo, SourceInfo } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { RepriceDetails } from './reprice-details';
import { TranslocoService } from '@jsverse/transloco';
import { SortingColumnHeadersLogic } from '@hcworkspace/ecui/ui-common';
import { DeletedRepricingItem } from './DeletedRepricingItem';
import { HttpErrorResponse } from '@angular/common/http';

export class RepriceCostLibraryItem {
  estimateItems: EstimateItem[] = [];
  libraryId: string;
  itemRepriced: boolean = false;
  costCenterId: string;
  originalCLId: string;
  itemsToUpdate: { [itemId: string]: JsonPatch };
  itemPatches = new JsonPatch();
  costTypesPatches = new JsonPatch();
  costTypesToAdd: { [itemId: string]: JsonPatch };
  costTypes: CostTypeVM[] = [];
  repricedItemIds: string[] = [];
  selectedItemIds: string[] = [];
  costLibraries: CostLibraryDto[] = [];
  estimate: Estimate;
  items: ItemDto[];
  costCenterSelectionInfoList: selectionInfo[];
  private getRepricedCLItemsSubject: ReplaySubject<RepriceDetails>;

  estimateItemIndexSubject = new Subject<number>();
  estimateItemIndexObservable$ = this.estimateItemIndexSubject.asObservable();
  estimateItemIndex = 0;
  wbsOrOtherItemsRepriced = false;
  costItemsRepriced = false;
  isItemCostCenterDeleted = false;
  deletedItemColumnInfos: ColumnInfo[] = [];
  deletedItemColumnHeadersLogic: SortingColumnHeadersLogic<DeletedRepricingItem>;

  constructor(
    public itemService: CostLibraryItemService,
    public modalAdapters: ModalAdapter[],
    public translation: TranslocoService
  ) {
    this.deletedItemColumnHeadersLogic = new SortingColumnHeadersLogic<DeletedRepricingItem>();
  }

  applyRepricing(
    data: RepriceDetails,
    getRepricedCLItemsSubject: ReplaySubject<RepriceDetails>,
    estimate: Estimate,
    costLibraries: CostLibrary[]
  ) {
    this.getRepricedCLItemsSubject = getRepricedCLItemsSubject;
    this.estimate = estimate;
    this.costLibraries = costLibraries;
    this.costTypes = this.estimate?.costTypes.map((ct) => CostTypeVM.fromDto(ct.toDto() as CostTypeDto)) ?? [];
    this.estimateItemIndex = 0;
    this.getToRepriceCLItemDetails(data);
    this.estimateItems = this.estimateItems.filter((estimateItem) => !estimateItem.isAssemblyHeaderOrFooter);
    this.selectedItemIds = this.estimateItems
      .map((estItem) => {
        return estItem.costLibraryItemId;
      })
      .filter((id) => id);

    this.estimateItems =
      this.libraryId !== this.originalCLId
        ? this.estimateItems.filter((x) => x.costLibraryId === this.libraryId)
        : this.estimateItems;

    if (this.costCenterId) {
      this.estimateItems = this.estimateItems.filter((item) =>
        Object.values(item.costItemsByCode).find((costDetails) => costDetails.costCenterId === this.costCenterId)
      );
    }

    const itemIds: string[] = this.estimateItems
      .map((x) => {
        return x.costLibraryItemId;
      })
      .filter((id) => id);

    if (this.estimateItems.length === 0) {
      this.costItemsRepriced = true;
      this.wbsOrOtherItemsRepriced = true;
      this.repriceComplete();
      return;
    }

    this.itemService.getItemsByIds(itemIds).subscribe({
      next: (items) => {
        this.items = items;
        this.costCenterSelectionInfoList = [];

        const deletedClItems = items
          ? this.estimateItems.filter(
              (estItemFields) => items.findIndex((fields) => fields.id === estItemFields.costLibraryItemId) === -1
            )
          : this.estimateItems;

        if (deletedClItems.length > 0) {
          let deletedItems: DeletedRepricingItem[] = [];
          deletedClItems.forEach((deletedClItem) => {
            let deletedItem = new DeletedRepricingItem();
            deletedItem.code = deletedClItem.code;
            deletedItem.description = deletedClItem.description;
            const costLibrary = this.costLibraries?.find((lib) => lib.id === deletedClItem?.costLibraryId);
            const messageKeyPrefix = 'estimates.estimate.repriceProblemItemsPopup.';

            if (costLibrary) {
              deletedItem.costLibrary = costLibrary.isOnline
                ? costLibrary.name
                : this.translation.translate(messageKeyPrefix + 'inactiveCostLibraryMessage');
            } else {
              const messageKey =
                messageKeyPrefix + (deletedClItem.costLibraryId ? 'deletedLibraryMessage' : 'noCostLibraryMessage');
              deletedItem.costLibrary = this.translation.translate(messageKey);
            }

            deletedItems.push(deletedItem);
          });

          const modalAdapter = this.modalAdapters?.find((ma) => ma.id === 'tableModal');
          if (modalAdapter) {
            this.createColumnInfos();
            this.deletedItemColumnHeadersLogic.rows = deletedItems;
            const deletedData = {
              columnInfos: this.deletedItemColumnInfos,
              columnHeadersLogic: this.deletedItemColumnHeadersLogic,
              headingText: this.translation.translate<string>(
                'estimates.estimate.repriceProblemItemsPopup.problemItemsMessage'
              ),
              titleText: this.translation.translate<string>('repriceItems.repriceCostLibraryItemTitle'),
              confirmButton: this.translation.translate<string>('continueButton'),
              cancelButton: this.translation.translate<string>('cancelButton'),
            };

            modalAdapter.init(deletedData);
            modalAdapter.show();
            modalAdapter.confirmClicked = () => {
              modalAdapter.hide();
              if (this.items) this.updateItems(data);
            };
            modalAdapter.cancelClicked = () => {
              modalAdapter.hide();
            };
          }
        } else {
          this.updateItems(data);
        }
      },
      error: (error) => {
        this.costItemsRepriced = true;
        this.wbsOrOtherItemsRepriced = true;
        this.repriceComplete(error);
      },
    });
  }

  updateItems(data: RepriceDetails) {
    const wbsItemFieldNames = data.fieldNames.filter((fieldName) => EstimateItem.isWbsItemFieldName(fieldName));
    const costItemFieldNames = data.fieldNames.filter((fieldName) => EstimateItem.isCostItemFieldName(fieldName));
    const otherFieldNames = data.fieldNames.filter(
      (fieldName) => !EstimateItem.isCostItemFieldName(fieldName) && !EstimateItem.isWbsItemFieldName(fieldName)
    );

    if (wbsItemFieldNames.length === 0 && otherFieldNames.length === 0) {
      this.wbsOrOtherItemsRepriced = true;
    }
    if (costItemFieldNames.length === 0) {
      this.costItemsRepriced = true;
    }

    if (wbsItemFieldNames.length > 0 || otherFieldNames.length > 0) {
      for (let ei = 0; ei < this.estimateItems.length; ei++) {
        this.itemPatches = new JsonPatch();
        this.itemRepriced = false;
        const estimateItem = this.estimateItems[ei];
        const item = this.items.find((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
        if (item) {
          if (wbsItemFieldNames.length > 0) {
            wbsItemFieldNames.forEach((fieldName) => {
              this.wbsUpdate(item, estimateItem, fieldName);
              this.repricedCLItems(this.itemRepriced, estimateItem);
            });
          }
          if (otherFieldNames.length > 0) {
            otherFieldNames.forEach((fieldName) => {
              fieldName = fieldName === 'formulaName' ? 'formulaId' : fieldName;
              const newValue = estimateItem.getFieldValue(fieldName);
              const oldValue = item[fieldName];
              if (oldValue !== newValue) {
                this.itemRepriced = true;
                this.itemPatches.replace(fieldName, newValue);
              }
              this.repricedCLItems(this.itemRepriced, estimateItem);
            });
          }
        }
        if (ei === this.estimateItems.length - 1) {
          this.wbsOrOtherItemsRepriced = true;
          this.repriceComplete();
        }
      }
    }

    this.estimateItemIndexObservable$.pipe(take(this.estimateItems.length)).subscribe((index) => {
      if (this.estimateItems && this.estimateItems[index]) {
        this.itemPatches = new JsonPatch();
        const estimateItem = this.estimateItems[index];
        const item = this.items.find((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
        if (item) {
          this.checkClItemCostTypeForUpdate(item, estimateItem, costItemFieldNames);
        } else {
          this.repricedCLItems(this.itemRepriced, estimateItem);
          this.getNextEstimateItem();
        }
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
    let clItemUpdateCostType: { costTypeCode: string; costItem: CostDto };
    if (clItemToUpdate) {
      clItemUpdateCostType = this.getCLItemCostsDetail(clItemToUpdate, fields[1], estimateItem);
    }

    if (!clItemUpdateCostType) {
      const costCenterSelectionInfo = this.costCenterSelectionInfoList.find(
        (entry) => entry.sourceId === clItemToUpdate.libraryId
      );
      if (costCenterSelectionInfo && costCenterSelectionInfo.selectedId && costCenterSelectionInfo.applyForAll) {
        let updatedEstimateItem = estimateItem;
        if (costCenterSelectionInfo) {
          updatedEstimateItem = this.updateEstimateItemCostCenter(
            estimateItem,
            fields[1],
            costCenterSelectionInfo?.selectedId
          );
        }
        costItemFieldNames.forEach((fieldName) => {
          this.costsUpdate(clItemToUpdate, updatedEstimateItem, fieldName);
        });
        this.repricedCLItems(this.itemRepriced, estimateItem);
        this.getNextEstimateItem();
      } else {
        this.promptUserForAlternateCostCenter(clItemToUpdate, estimateItem, costItemFieldNames);
      }
    } else {
      costItemFieldNames.forEach((fieldName) => {
        this.costsUpdate(clItemToUpdate, estimateItem, fieldName);
      });

      this.repricedCLItems(this.itemRepriced, estimateItem);
      this.getNextEstimateItem();
    }
  }

  promptUserForAlternateCostCenter(clItemToUpdate: ItemDto, estimateItem, costItemFieldNames: string[]) {
    const costLibrary = this.costLibraries.find((cl) => cl.id === clItemToUpdate.libraryId);
    const sourceInfo: SourceInfo = {
      sourceId: costLibrary?.id,
      sourceName: costLibrary?.name,
      itemsSourceList: [{ dropdownName: 'costCenter', dropdownList: costLibrary?.costCenters }],
      sourceItemCode: estimateItem.code,
      sourceItemDescription: estimateItem.description,
    };
    const data = {
      sourceInfo: sourceInfo,
      popupMessage: this.translation.translate<string>(
        'estimates.estimate.chooseCostCenterPopup.chooseCostCenterDescription',
        { costLibrary: '<b>' + sourceInfo.sourceName + '</b>' }
      ),
    };
    const modalAdapter = this.modalAdapters?.find((ma) => ma.id === 'selectModal');
    if (modalAdapter) {
      modalAdapter.confirmClicked = (selectionInfo: selectionInfo[]) => {
        this.costCenterSelectionInfoList.push(selectionInfo[0]);
        costItemFieldNames.forEach((fieldName) => {
          const fields: string[] = fieldName.split('.');
          if (this.isItemCostCenterDeleted) {
            const updatedEstimateItem = this.updateEstimateItemCostCenter(
              estimateItem,
              fields[1],
              selectionInfo[0]?.selectedId
            );
            estimateItem = updatedEstimateItem;
            this.costsUpdate(clItemToUpdate, updatedEstimateItem, fieldName);
          } else {
            FieldPath.setValueFromPropertyPath(
              estimateItem,
              'costItemsByCode.' + fields[1] + '.costCenterId',
              selectionInfo[0]?.selectedId
            );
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
      this.estimateItemIndexSubject.complete();
      this.costItemsRepriced = true;
      this.repriceComplete();
    } else {
      this.estimateItemIndexSubject.next(this.estimateItemIndex);
    }
  }

  updateEstimateItemCostCenter(estimateItem: EstimateItem, field: string, selectedCostCenterId: string): EstimateItem {
    const updatedEstimateItem = new EstimateItem(estimateItem.estimate, estimateItem.id);
    estimateItem.clone(updatedEstimateItem);
    FieldPath.setValueFromPropertyPath(
      updatedEstimateItem,
      'costItemsByCode.' + field + '.costCenterId',
      selectedCostCenterId
    );
    estimateItem = updatedEstimateItem;
    return updatedEstimateItem;
  }

  costsUpdate(clItemToUpdate: ItemDto, estimateItem: EstimateItem, fieldName: string) {
    const fields: string[] = fieldName.split('.');
    let clItemUpdateCostType;

    if (clItemToUpdate) {
      clItemUpdateCostType = this.getCLItemCostsDetail(clItemToUpdate, fields[1], estimateItem);
    }

    const updateFieldDetail = this.updateFieldDetail(fields[2], fieldName, estimateItem);
    const propertyName = updateFieldDetail.propertyName;
    let newValue = updateFieldDetail.value as any;
    const estimateItemCostTypeId = estimateItem.costItemsByCode[fields[1]]?.costTypeId;
    const oldValue = FieldPath.getValueFromPropertyPath(clItemUpdateCostType?.costItem, propertyName);
    if (!newValue) {
      newValue = 0;
    }
    if (oldValue !== newValue) {
      this.createJsonPatch(propertyName, newValue, clItemUpdateCostType, estimateItemCostTypeId);
    }
  }

  repricedCLItems(itemRepriced: boolean, estimateItem: EstimateItem) {
    if (itemRepriced) {
      this.itemRepriced = false;
      if (!this.itemsToUpdate) {
        this.itemsToUpdate = {};
      }
      if (this.repricedItemIds.indexOf(estimateItem.id) === -1) {
        this.repricedItemIds.push(estimateItem.id);
      }
      if (this.itemsToUpdate[estimateItem.costLibraryItemId]) {
        this.itemsToUpdate[estimateItem.costLibraryItemId].items.push(...this.itemPatches.items);
      } else {
        this.itemsToUpdate[estimateItem.costLibraryItemId] = this.itemPatches;
      }
      if (this.costTypesToAdd) {
        this.costTypesToAdd[estimateItem.costLibraryItemId] = this.costTypesPatches;
      }
    }
  }

  repriceComplete(error: HttpErrorResponse = null) {
    if (this.costItemsRepriced && this.wbsOrOtherItemsRepriced) {
      let result = {} as RepriceDetails;

      result.repricedItemIds = this.repricedItemIds;
      result.selectedItemIds = this.selectedItemIds;
      result.itemsToUpdate = this.itemsToUpdate;
      result.costTypesToAdd = this.costTypesToAdd;
      result.error = error;
      this.getRepricedCLItemsSubject.next(result);
      this.getRepricedCLItemsSubject.complete();
    }
  }

  updateFieldDetail(
    toUpdatefield: string,
    fieldName: string,
    estimateItem: EstimateItem
  ): { propertyName: string; value: string } {
    let result = { propertyName: '', value: '' };
    let propertyName = toUpdatefield;
    let newValue = estimateItem.getFieldValue(fieldName);
    if (toUpdatefield === 'conversionByUnit') {
      propertyName = FieldPath.nameof<CostItem>('conversion');
    } else if (toUpdatefield === 'conversionUnit') {
      propertyName = FieldPath.nameof<CostItem>('flags');
      newValue = newValue == ConversionUnitKey.TimePerQty ? CostItemFlags.None : CostItemFlags.showConversionInverted;
    }
    result.propertyName = propertyName;
    result.value = newValue;
    return result;
  }

  wbsUpdate(item: ItemDto, estimateItem: EstimateItem, fieldName: string) {
    const estimateWbsItem = estimateItem.getLowestWbsAssignmentFromFieldName(fieldName);
    const clWbsItem = this.getCLItemWbsDetail(item, estimateItem, fieldName);
    const estUnassigned = !estimateWbsItem || estimateWbsItem.isUnassignedWbsItem;
    const clUnassigned = !clWbsItem || clWbsItem.isUnassignedWbsItem;

    let updateAssignment = false;
    if (clUnassigned || estUnassigned) {
      updateAssignment = clUnassigned !== estUnassigned;
    } else {
      updateAssignment = estimateWbsItem.id !== clWbsItem.id;
    }

    if (updateAssignment && estimateWbsItem) {
      // really should always have a estimateWbsItem, even if it is just the unassigned item
      const costLibrary = this.costLibraries.find((cl) => cl.id === item.libraryId);
      const findId = estimateWbsItem.wbsType?.wbsHierarchy?.id;
      const isWbsLinkedToCL = costLibrary && costLibrary.workBreakdownTypeIds.find((id) => id === findId)?.length > 0;
      if (isWbsLinkedToCL) {
        const patchPath = FieldPath.nameof<ItemDto>('workBreakDownIds') + '/' + estimateWbsItem.wbsType.code;
        this.itemRepriced = true;
        if (estUnassigned) {
          this.itemPatches.remove(patchPath);
        } else if (clUnassigned) {
          this.itemPatches.add(patchPath, estimateWbsItem.id);
        } else {
          this.itemPatches.replace(patchPath, estimateWbsItem.id);
        }
      }
    }
  }

  getCLItemWbsDetail(item: ItemDto, estimateItem: EstimateItem, fieldName: string): WbsItem {
    const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
    let wbsItem: WbsItem;
    if (wbsFieldNameParts) {
      const wbsType = estimateItem.estimate.wbsTypes.find((wt) => wt.code === wbsFieldNameParts[1]);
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
    const costLibrary = this.costLibraries.find((cl) => cl.id === item.libraryId);
    /// TO check if cost type exists in item.
    const isCostCenterValid = this.validateCostCenter(
      //3766
      estimateItemCostCenterId
    );

    let costTypeCodes: string[] = [];
    let result: { costTypeCode: string; costItem: CostDto };
    let isClWithNoCostCenter = !estimateItemCostCenterId && !costLibrary?.costCenters?.length;

    const estimateItemCostType = estimateItem.costItemsByCode[estimateItemCostTypeCode];
    if (isCostCenterValid) {
      // To fetch only the required cost center types
      costTypeCodes = Object.entries(item.costs)
        .filter(
          ([costTypeCode, costDetail]) =>
            !costDetail?.costCenterId || costDetail?.costCenterId === estimateItemCostCenterId
        )
        .map(([costTypeCode]) => costTypeCode);
    }
    const costCenterId: string =
      estimateItemCostCenterId !== null
        ? estimateItemCostCenterId
        : Object.values(estimateItem.costItemsByCode).find((costDetails) => costDetails?.costCenterId !== null)
            ?.costCenterId;
    let costCenterAvailable: CostCenterDto;
    if (costCenterId) costCenterAvailable = costLibrary?.costCenters?.find((cc) => cc.id === costCenterId);

    if (costCenterId && !costCenterAvailable) {
      this.isItemCostCenterDeleted = true;
    }

    if (costTypeCodes.length > 0 || Object.keys(item.costs).length === 0 || costCenterAvailable) {
      // To fetch only the required cost type
      const costTypeCodeToUpdate = costTypeCodes.find(
        (costTypeCode) => costTypeCode.split('@')[0] === estimateItemCostTypeCode
      );

      if (costCenterAvailable) {
        estimateItemCostTypeCode = CostType.composeCostKey(estimateItemCostTypeCode, costCenterAvailable.name);
      }

      const costTypeToUpdate = item.costs[estimateItemCostTypeCode];
      if (costTypeToUpdate && costTypeToUpdate.costTypeId) {
        //update existing cost type
        result = { costTypeCode: estimateItemCostTypeCode, costItem: item.costs[estimateItemCostTypeCode] };
      } else if (
        (estimateItemCostType && (costCenterAvailable || isClWithNoCostCenter)) ||
        (costTypeToUpdate && costTypeToUpdate?.costTypeId?.trim().length === 0)
      ) {
        // Add new cost Type
        this.addCostType(estimateItemCostType?.costTypeId, costLibrary?.costCenters);
        result = { costTypeCode: estimateItemCostTypeCode, costItem: item.costs[costTypeCodeToUpdate] };
      }
    }

    if (!costCenterId && !isCostCenterValid) {
      result = undefined;
    }
    return result;
  }

  validateCostCenter(estimateItemCostCenterId: string): boolean {
    // Need to check for simplification.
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
    const sourceCostCenterId: string = estimateItem.getFieldValue('costItemsByCode.' + costTypeCode + '.costCenterId');
    return sourceCostCenterId ? sourceCostCenterId : null;
  }

  createJsonPatch(
    fieldName: string,
    newValue: any,
    clItemUpdateCostType: { costTypeCode: string; costItem: CostDto },
    estimateItemCostTypeId: string
  ) {
    if (clItemUpdateCostType) {
      this.itemRepriced = true;
      this.itemPatches.replace('costs.' + clItemUpdateCostType?.costTypeCode + '.' + fieldName, newValue);
    }

    if (clItemUpdateCostType && clItemUpdateCostType?.costItem) {
      if (!clItemUpdateCostType.costItem.costTypeId) {
        // if cost type has been removed from CL item earlier , cost type id will be null
        this.itemPatches.replace(
          'costs.' + clItemUpdateCostType.costTypeCode + '.' + nameof<CostDto>('costTypeId'),
          estimateItemCostTypeId
        );
      }
      let costItem = Cost.fromDto(clItemUpdateCostType.costItem, [], this.costTypes, []);
      let trackableChangeUpdate = RecalcOnChanges.recalcCostItem(costItem, fieldName, newValue);
      let changes = trackableChangeUpdate.toValues;
      FieldPath.setValueFromPropertyPath(clItemUpdateCostType.costItem, fieldName, newValue); //Setting it in local CL item costs for further recalc
      Object.keys(changes).forEach((key) => {
        const newValueRecalc = changes[key];
        this.itemPatches.replace('costs.' + clItemUpdateCostType.costTypeCode + '.' + key, newValueRecalc);
      });
    }
  }

  addCostType(costTypeId: string, costCenter?: CostCenterDto[]) {
    const costTypeToAdd = this.costTypes.find((x) => x.id === costTypeId);
    if (costTypeToAdd) {
      if (costCenter?.length > 0) {
        costCenter.forEach((costCenter) => {
          this.composeCostPath(costTypeToAdd, costCenter);
        });
      } else {
        this.composeCostPath(costTypeToAdd);
      }
    }

    if (!this.costTypesToAdd) {
      // New cost type to add exist
      this.costTypesToAdd = {};
    }
  }

  composeCostPath(costTypeToAdd: CostTypeVM, costCenter?: CostCenterDto) {
    const costs = {};
    const costPath = CostTypeVM.composeCostPath(costTypeToAdd, costCenter);
    costs[nameof<CostDto>('costTypeId')] = costTypeToAdd.id;
    if (costCenter) {
      costs[nameof<CostDto>('costCenterId')] = costCenter.id;
    }
    this.costTypesPatches.add(costPath, costs);
  }

  createColumnInfos() {
    this.deletedItemColumnInfos = [
      this.createColumnInfo(FieldPath.nameof<DeletedRepricingItem>('code'), 'Code', 160, DataType.String),
      this.createColumnInfo(FieldPath.nameof<DeletedRepricingItem>('description'), 'Description', 320, DataType.String),
      this.createColumnInfo(
        FieldPath.nameof<DeletedRepricingItem>('costLibrary'),
        'Cost Library',
        240,
        DataType.String
      ),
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
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, '', format);

    columnInfo.label = label;
    columnInfo.valueToTextMap = valueToTextMap;
    columnInfo.displayAsIcon = displayAsIcon;

    return columnInfo;
  }
}
