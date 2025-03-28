import { Estimate } from '../../data/Estimate';
import { WbsItem } from '../../data/wbs-hierarchy-type-item';
import { EstimateDataAccess } from '../../services/EstimateDataAccess';
import { TranslocoService } from '@ngneat/transloco';
import {
  ChangeMethod,
} from '@hcworkspace/ecui/utils-common-model';
import {
  TrackableChange
} from '@hcworkspace/ecui/utils-common';
import {
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import { EstimateChangeHelper } from './helpers/EstimateChangeHelper';

export class EstimateWbsItemsChange {
  constructor(
    private translation: TranslocoService,
    private changeHelper: EstimateChangeHelper,
    public estimateDataAccess: EstimateDataAccess,
    private readonly _snackbarService: SnackbarService) {
  }

  getAllChildren(wbsItem: WbsItem, allChildren: WbsItem[]) {
    const children = wbsItem.getChildItems();

    children.forEach(wi => allChildren.push(wi));
    children.forEach(wi => this.getAllChildren(wi, allChildren));
  }

  wbsItemWasDeleted(estimate: Estimate, wbsItemId: string) {
    let wbsItemToDelete = estimate ? estimate.wbsItems.getById(wbsItemId) : undefined;
    if (wbsItemToDelete) {
      const allChildren: WbsItem[] = [];
      let lowestLevelWbsItems: WbsItem[] = [];

      if (wbsItemToDelete.isLowestLevel) {
        lowestLevelWbsItems.push(wbsItemToDelete);
      } else {
        this.getAllChildren(wbsItemToDelete, allChildren);
          lowestLevelWbsItems = allChildren.filter(wi => wi.isLowestLevel && !wi.isUnassignedWbsItem);
      }

      if (this.estimateDataAccess)
          this.estimateDataAccess.batchUpdateBegin();

      try {
        if (this.estimateDataAccess) {
          estimate.estimateItems.forEach((ei) => {
                lowestLevelWbsItems.forEach(wbsItem => {
              if (wbsItem.wbsType && ei.wbsItemsByCode[wbsItem.wbsType.code] === wbsItem) {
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
        this.showSnackbar(this.translation.translate("wbs.itemRowHeader.wbsItemDeleteEstimateItemUpdateFailed"), SnackbarEntryMessageType.Error);
      } finally {

          if (this.estimateDataAccess)
            this.estimateDataAccess.batchUpdateEnd();

          allChildren.forEach(wi => {
            estimate.wbsItems.removeById(wi.id);
            if (wi.wbsType)
              wi.wbsType.wbsItems.removeById(wi.id);
        });

        estimate.wbsItems.removeById(wbsItemToDelete.id);
        wbsItemToDelete.wbsType.wbsItems.removeById(wbsItemToDelete.id);
      }
    }
  }

  wbsItemWasUpdated(estimate: Estimate, wbsItemChanged: {id: string; code: string; name: string; parentWbsItemId: string; wbsType: {id: string}}) {
      const wbsItem = estimate ? estimate.wbsItems.getById(wbsItemChanged?.id) : undefined;
      if (wbsItem) {

        // these are the only fields the user can edit 
        wbsItem.code = wbsItemChanged.code;
        wbsItem.name = wbsItemChanged.name;
      }
  }

  wbsItemWasAdded(
    estimate: Estimate,
    wbsItemAdded: { id: string; code: string; name: string; parentWbsItemId: string; wbsType: { id: string } }
  ) {
    if (estimate && wbsItemAdded && (wbsItemAdded.code || wbsItemAdded.name)) {
        const wbsType = estimate.wbsTypes.getById(wbsItemAdded.wbsType.id);
        const wbsItemParent = estimate.wbsItems.getById(wbsItemAdded.parentWbsItemId);
        const wbsItem = new WbsItem(estimate, wbsItemAdded.id, wbsItemAdded.code, wbsItemAdded.name, wbsType, wbsItemAdded.parentWbsItemId);
        wbsItem.parentWbsItem = wbsItemParent;
        estimate.wbsItems.add(wbsItem);
    }
  }

  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      const cm = this.changeHelper.toChangeModel(
        localStorage.getItem('userId') ?? "",
        localStorage.getItem('userName') ?? "",
        change
      );
      this.changeHelper.receiveChange(cm);
    }
  }

  public showSnackbar(
    messageId: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this._snackbarService.show(EstimateWbsItemsChange.name, messageType, messageId, actionType);
  }
}