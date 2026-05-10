import { CostLibraryItemService,CostLibraryDto,ItemDto, CostLibrary } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ConversionUnitKey, CostItemFlags } from '@hcworkspace/ecui/shared/cost-types/model';
import { FieldPath, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { ColumnInfo, DataType, SimpleColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { ReplaySubject, Subject } from 'rxjs';
import { ModalAdapter } from '@hcworkspace/ecui/ui-common';
import { DeletedRepricingItem } from './DeletedRepricingItem';
import { SortingColumnHeadersLogic } from '@hcworkspace/ecui/ui-common';
import { TranslocoService } from '@jsverse/transloco';
import { BaseModalData } from '@hcworkspace/ecui/ui-common';
import { HttpErrorResponse } from '@angular/common/http';

export class RepriceEstimateItem {
  estimateItems: EstimateItem[] = [];
  repricedItemIds: string[] = [];
  selectedItemIds: string[] = [];
  libraryId: string;
  itemRepriced: boolean;
  costCenterId: string;
  originalCLId: string;
  repriceComplete = false;
  
  deletedItemColumnInfos: ColumnInfo[] = [];
  deletedItemColumnHeadersLogic: SortingColumnHeadersLogic<DeletedRepricingItem>;
  costLibraries: CostLibraryDto[] = [];
  items:ItemDto[] =[];
  private getRepricedEstItemsSubject: ReplaySubject<RepriceDetails>;

  constructor(
    public itemService: CostLibraryItemService,
    public modalAdapters: ModalAdapter[], 
    public translation: TranslocoService) {
    this.deletedItemColumnHeadersLogic = new SortingColumnHeadersLogic<DeletedRepricingItem>();
  }

  applyRepricing(data: RepriceDetails, getRepricedEstItemsSubject: ReplaySubject<RepriceDetails>, costLibraries: CostLibrary[]) {
    this.getRepricedEstItemsSubject = getRepricedEstItemsSubject;
    this.costLibraries = costLibraries;
    this.getToRepriceEstimateItemDetails(data);

    this.selectedItemIds = this.estimateItems.map((x) => {
      return x.id;
    });

    this.estimateItems =
      this.libraryId !== this.originalCLId
        ? this.estimateItems.filter((x) => x.costLibraryId === this.libraryId)
        : this.estimateItems;
    const itemIds: string[] = this.estimateItems.map((x) => {
      return x.costLibraryItemId;
    });

    this.repricedItemIds = [];

    this.itemService.getItemsByIds(itemIds).subscribe((items) => {
      this.items = items;
      const deletedClItems = items ? this.estimateItems.filter((estItemFields) =>
        items.findIndex(fields=>fields.id === estItemFields.costLibraryItemId) === -1) : this.estimateItems;
      if (deletedClItems.length > 0) {
        let deletedItems: DeletedRepricingItem[] = [];
        deletedClItems.forEach(deletedClItem => {
            let deletedItem = new DeletedRepricingItem();
            deletedItem.code = deletedClItem.code;
            deletedItem.description= deletedClItem.description;
            const costLibrary = this.costLibraries?.find((lib) => lib.id === deletedClItem?.costLibraryId);
            const messageKeyPrefix = "estimates.estimate.repriceProblemItemsPopup.";

            if (costLibrary) {
              deletedItem.costLibrary = costLibrary.isOnline ? costLibrary.name : this.translation.translate(messageKeyPrefix + "inactiveCostLibraryMessage");
            } else {
              const messageKey = messageKeyPrefix + (deletedClItem.costLibraryId ? "deletedLibraryMessage" : "noCostLibraryMessage");
              deletedItem.costLibrary = this.translation.translate(messageKey);
            }

            deletedItems.push(deletedItem);
         });
         const modalAdapter = this.modalAdapters?.find((ma) => ma.id === 'tableModal');
         if (modalAdapter) {
           this.createColumnInfos();
           this.deletedItemColumnHeadersLogic.rows = deletedItems;
           const deletedData = {
             columnInfos:this.deletedItemColumnInfos ,
             columnHeadersLogic: this.deletedItemColumnHeadersLogic,
             headingText: this.translation.translate<string>("estimates.estimate.repriceProblemItemsPopup.problemItemsMessage"),
             titleText: this.translation.translate<string>("insertColumns.repriceEstimateItemTitle"),
             confirmButton:this.translation.translate<string>("continueButton"),
             cancelButton:this.translation.translate<string>("cancelButton")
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
    });
  }

  updateItems(data: RepriceDetails){
    let result = {} as RepriceDetails;
    for (let ei = 0; ei < this.estimateItems.length; ei++) {
      this.itemRepriced = false;
      const estimateItem = this.estimateItems[ei];
      let item = this.items?.find((x: { id: string }) => x.id === estimateItem.costLibraryItemId);
      if (item) {
        data.fieldNames.forEach((fieldName: string) => {
          let fields: string[] = fieldName.split('.');
          if (EstimateItem.isCostItemFieldName(fieldName)) {
            const sourceValue = this.getSourceItemCostsDetail(item, fields[1], estimateItem);
            if (sourceValue) {
              let getPropertyName = fields[2] === 'conversionByUnit' ? 'conversion' : fields[2];
              this.costsRepricing(estimateItem, fieldName, sourceValue, getPropertyName);
              if (!this.repriceComplete) {
                this.repriceComplete = true;
              }
            } else {
              this.repriceComplete = false;
              const data1 = new BaseModalData();
              data1.modalClass = 'modal-lg';
              data1.width = '560px';

              data1.title = this.translation.translate<string>('estimates.estimate.chooseCostCenterPopup.title');
              data1.paragraphs = [
                this.translation.translate<string>('estimates.estimate.chooseCostCenterPopup.costCenterDescription'),
              ];

              data1.okText = this.translation.translate('ok');
              const modalAdapter = this.modalAdapters?.find((ma) => ma.id === 'simpleModal');
              if (modalAdapter) {
                  modalAdapter.init(data1);
                  modalAdapter.show();
                  modalAdapter.confirmClicked = () => {
                      this.repriceComplete = true;
                      result.estimateItems = this.estimateItems;
                      result.repricedItemIds = this.repricedItemIds;
                      result.selectedItemIds = this.selectedItemIds;
                      this.getRepricedEstItemsSubject.next(result);
                      this.getRepricedEstItemsSubject.complete();
                    };
              }
            }
          } else if (EstimateItem.isWbsItemFieldName(fieldName)) {
            this.wbsRepricing(estimateItem, fieldName, item);
            if (!this.repriceComplete) {
              this.repriceComplete = true;
            }
          } else {
            // to update other than costs and wbs fields
            fieldName = fieldName === 'formulaName' ? 'formulaId' : fieldName;
            const oldValue = estimateItem.getFieldValue(fieldName);
            const newValue = item[fieldName];
            if (oldValue !== newValue) {
              this.itemRepriced = true;
              estimateItem.setFieldValue(fieldName, newValue);
              const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);
            }
          }
        });
      }
      if (this.itemRepriced) {
        this.repricedItemIds.push(estimateItem.id);
      }
    }

    if (this.repriceComplete) {
      result.estimateItems = this.estimateItems;
      result.repricedItemIds = this.repricedItemIds;
      result.selectedItemIds = this.selectedItemIds;
      this.getRepricedEstItemsSubject.next(result);
      this.getRepricedEstItemsSubject.complete();
     }
  }

  costsRepricing(estimateItem: EstimateItem, fieldName: string, sourceValue: any, propertyName: any) {
    let oldValue = estimateItem.getFieldValue(fieldName);
    let newValue = FieldPath.getValueFromPropertyPath(sourceValue, propertyName);

    if (propertyName === "flags") {
      propertyName = "conversionUnit";
      newValue = newValue == CostItemFlags.None ? ConversionUnitKey.TimePerQty : ConversionUnitKey.QtyPerTime
    }
    if (newValue === 0) {
      newValue = undefined;
    }
    if (oldValue === ConversionUnitKey.TimePerQty) {
      oldValue = undefined;
    }

    if (oldValue !== newValue) {
      this.itemRepriced = true;
      estimateItem.setFieldValue(fieldName, newValue);
      const trackableChangeUpdate = estimateItem.recalcOnFieldChange(fieldName, oldValue, newValue);
    }
  }

  wbsRepricing(estimateItem: EstimateItem, fieldName: string, item: any) {
    const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
    if (wbsFieldNameParts) {
      const wbsType = estimateItem.estimate.wbsTypes.find((wt) => wt.code === wbsFieldNameParts[1]);
      if (wbsType) {
        const bottomWbsType = wbsType.wbsHierarchy.wbsTypes.last();
        if (bottomWbsType) {
          let wbsItemId = item.workBreakDownIds[bottomWbsType.code];
          const oldWbsItem = estimateItem.getFieldValue(fieldName);
          const wbsItem = estimateItem.estimate.wbsItems.getById(wbsItemId);
          const oldUnassigned = (!oldWbsItem || oldWbsItem.isUnassignedWbsItem);
          const newUnassigned = (!wbsItem || wbsItem.isUnassignedWbsItem);
      
          let updateAssignment = false;
          if (oldUnassigned || newUnassigned) {
            updateAssignment = oldUnassigned !== newUnassigned;
          } else {
            updateAssignment = oldWbsItem.id !== wbsItem.id;
          }

          if (updateAssignment) {
            this.itemRepriced = true;
            const trackableChangeUpdate = estimateItem.assignWbsItemByWbsTypeCode(
              bottomWbsType.code,
              wbsItem
            );
          }
        }
      }
    }
  }

  getSourceItemCostsDetail(item: any, costTypeName: string, estimateItem: EstimateItem): any {
    const estimateItemCostCenterId: string = this.getEstimateItemCostCenter(estimateItem, costTypeName);
    if (this.libraryId === this.originalCLId || (this.costCenterId && this.costCenterId === estimateItemCostCenterId)) {
      for (const x of Object.keys(item.costs)) {
        const itemCostType = x.split('@')[0];
        if (item.costs[x].costCenterId === estimateItemCostCenterId && itemCostType === costTypeName) {
          return item.costs[x];
        }
      }
    } else if (!this.costCenterId && !estimateItemCostCenterId) {
      return FieldPath.getValueFromPropertyPath(item, 'costs[' + costTypeName + ']');
    }
  }

  getEstimateItemCostCenter(estimateItem: EstimateItem, costTypeName: string): string {
    const sourceCostCenterId: string = estimateItem.getFieldValue('costItemsByCode.' + costTypeName + '.costCenterId');
    return sourceCostCenterId ? sourceCostCenterId : null;
  }

  getToRepriceEstimateItemDetails(data: RepriceDetails) {
    this.originalCLId = data.originalCLId;
    this.estimateItems = data.estimateItems;
    this.libraryId = data.libraryId;
    this.costCenterId = data.costCenterId;
  }

  createColumnInfos() {
    this.deletedItemColumnInfos = [
      this.createColumnInfo(FieldPath.nameof<DeletedRepricingItem>("code"), "Code", 160, DataType.String),
      this.createColumnInfo(FieldPath.nameof<DeletedRepricingItem>("description"), "Description", 320, DataType.String),
      this.createColumnInfo(FieldPath.nameof<DeletedRepricingItem>("costLibrary"), "Cost Library", 240, DataType.String)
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
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, "", format);

    columnInfo.label = label;
    columnInfo.valueToTextMap = valueToTextMap;
    columnInfo.displayAsIcon = displayAsIcon;

    return columnInfo;
  }

}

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
