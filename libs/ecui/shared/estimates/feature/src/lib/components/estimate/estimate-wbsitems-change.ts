import { Estimate } from '../../data/estimate';
import { WbsItem } from '../../data/wbs-hierarchy-type-item';
import { EstimateDataAccess } from '../../services/estimate-data-access';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { TrackableChange } from '@hcworkspace/ecui/utils-common';
import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';

// When editing Estimate-level WBS items, the items get added, delete, updated through the
// wbs services but those changes have to be applies to the estimate as well.  That is done here.
//
export class EstimateWbsItemsChange {
  constructor(
    public estimateDataAccess: EstimateDataAccess,
    public changeHelper: EstimateChangeHelper
  ) {}

  getAllChildren(wbsItem: WbsItem, allChildren: WbsItem[]) {
    const children = wbsItem.getChildItems();

    children.forEach((wi) => allChildren.push(wi));
    children.forEach((wi) => this.getAllChildren(wi, allChildren));
  }

  deleteWbsItemFromEstimate(estimate: Estimate, wbsItemId: string): boolean {
    let wbsItemToDelete = estimate ? estimate.wbsItems.getById(wbsItemId) : undefined;
    let success = true;

    if (wbsItemToDelete) {
      const allChildren: WbsItem[] = [];
      let lowestLevelWbsItems: WbsItem[] = [];

      if (wbsItemToDelete.isLowestLevel) {
        lowestLevelWbsItems.push(wbsItemToDelete);
      } else {
        this.getAllChildren(wbsItemToDelete, allChildren);
        lowestLevelWbsItems = allChildren.filter((wi) => wi.isLowestLevel && !wi.isUnassignedWbsItem);
      }

      if (this.estimateDataAccess) {
        this.estimateDataAccess.batchUpdateBegin();
      }

      try {
        if (this.estimateDataAccess) {
          estimate.estimateItems.forEach((ei) => {
            lowestLevelWbsItems.forEach((wbsItem) => {
              if (ei.wbsItemsByCode[wbsItem.wbsType.code] === wbsItem) {
                let trackableChangeUpdate = ei.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, undefined);
                trackableChangeUpdate.changeMethod = ChangeMethod.ReferencedItemDeleted;
                this.estimateDataAccess.updateItem(
                  ei.typeId,
                  ei,
                  trackableChangeUpdate.baseChangeFieldName,
                  trackableChangeUpdate,
                  ChangeMethod.ReferencedItemDeleted
                );
                this.trackableChangeHappened(trackableChangeUpdate);
              }
            });
          });
        }
      } catch {
        success = false;
      } finally {
        if (this.estimateDataAccess) {
          this.estimateDataAccess.batchUpdateEnd();
        }

        allChildren.forEach((wi) => {
          estimate.wbsItems.removeById(wi.id);
          if (wi.wbsType) {
            wi.wbsType.wbsItems.removeById(wi.id);
          }
        });

        estimate.wbsItems.removeById(wbsItemToDelete.id);
        wbsItemToDelete.wbsType.wbsItems.removeById(wbsItemToDelete.id);
      }
    }

    return success;
  }

  updateWbsItemInEstimate(
    estimate: Estimate,
    wbsItemChanged: { id: string; code: string; name: string; parentWbsItemId: string; wbsType: { id: string } }
  ) {
    const wbsItem = estimate ? estimate.wbsItems.getById(wbsItemChanged?.id) : undefined;
    if (wbsItem) {
      // these are the only fields the user can edit
      wbsItem.code = wbsItemChanged.code;
      wbsItem.name = wbsItemChanged.name;
    }
  }

  addWbsItemToEstimate(
    estimate: Estimate,
    wbsItemAdded: { id: string; code: string; name: string; parentWbsItemId: string; wbsType: { id: string } }
  ) {
    if (estimate && wbsItemAdded && (wbsItemAdded.code || wbsItemAdded.name)) {
      const wbsType = estimate.wbsTypes.getById(wbsItemAdded.wbsType.id);
      const wbsItemParent = estimate.wbsItems.getById(wbsItemAdded.parentWbsItemId);
      const wbsItem = new WbsItem(
        estimate,
        wbsItemAdded.id,
        wbsItemAdded.code,
        wbsItemAdded.name,
        wbsType,
        wbsItemAdded.parentWbsItemId
      );
      wbsItem.parentWbsItem = wbsItemParent;
      estimate.wbsItems.add(wbsItem);
    }
  }

  trackableChangeHappened(change: TrackableChange) {
    const cm = this.changeHelper.toChangeModel(
      localStorage.getItem('userId') ?? '',
      localStorage.getItem('userName') ?? '',
      change
    );
    this.changeHelper.receiveChange(cm);
  }
}
