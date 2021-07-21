import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Injectable, OnDestroy } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { filter, take, takeWhile } from 'rxjs/operators';
import { cloneDeep } from 'lodash';

@Injectable({
  providedIn: 'root',
})
export class EstimateItemHelper implements OnDestroy {
  // This a shared service used in HcuiGraphicalTakeoffFeatureModule and HcuiEstimateTakeoffFeatureModule.
  // This service depends on EstimateTakeoffFacade, WbsFacade and LicenseFacade.
  // It is placed in the app/services/ in order to avoid circular dependecies between modules. EstimateTakeoffFacade it is used here in `addEstimateItem` and also in TakeoffSearchComponent and in CustomItemsOverviewComponent where `addEstimateItem` it's called.
  isWbsBaseEnabled: boolean;
  isAlive = true;
  defaultNodeCopies: WbsNode[] = [];
  activeWbsNodes: WbsNode[] = [];

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private wbsFacade: WbsFacade,
    private licenseFacade: LicenseFacade
  ) {
    this.licenseFacade.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.isWbsBaseEnabled = featureWBS;
    });
    this.wbsFacade.defaultNodeCopies$.pipe(takeWhile(() => this.isAlive)).subscribe((result) => {
      this.defaultNodeCopies = cloneDeep(result);
    });
    this.wbsFacade.activeWbsNodes$.pipe(takeWhile(() => this.isAlive)).subscribe((result) => {
      this.activeWbsNodes = cloneDeep(result);
    });
  }

  // This method it's used to create an estimate line item with/without a wbs node:
  // - If a WBS tag wasn't selected for a LineItem, setLastUserWbsNode is called to save in state that no node has been selected. After this call, `createEstimateLineItem` is called in order to save the LineItem into the database.
  // - If an existing WBS tag was selected, setLastUserWbsNode is called to save in state the tag that has been selected. After this call, the selected tag is appended to the LineItem and `createEstimateLineItem` is called to save the LineItem into the database.
  // - If the selected WBS tag doesn't exists, it will firstly be created using Organizer Service and then will be saved in state. After this call, `createEstimateLineItem` is called to save the LineItem into the database.
  // The setLastUserWbsNode sets the last used WBS tag in order to have it selected in the Work breakdown dropdown, for all the sliders.
  public addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode) {
    if (this.isWbsBaseEnabled) {
      if (node.id == null && node.nodeName == null) {
        //no tag has been selected
        this.wbsFacade.setLastUserWbsNode(null);
        this.estimateTakeoffFacade.createLineItem(estimateLineItem);
      } else if (node.id != null) {
        //the selected tag exists
        this.wbsFacade.setLastUserWbsNode(node);
        this.buildWbsMetadataForItems(estimateLineItem, node);
        this.estimateTakeoffFacade.createLineItem(estimateLineItem);
      } else {
        //check if the selected node is a default node and has a copy
        const defaultNodeCopy = this.defaultNodeCopies.find((defNodeCopy) => defNodeCopy.nodeName === node.nodeName);
        const defaultNode =
          defaultNodeCopy != null ? this.activeWbsNodes.find((node) => node.id === defaultNodeCopy.id) : undefined;

        //if the node is a default node copy and the default node is not undefined, use the details of the default node and reactivate the copy
        //it handles the case when a user reactivates a default deleted node once an estimate line item is committed
        if (defaultNodeCopy != null && defaultNode != null) {
          this.wbsFacade.setLastUserWbsNode(defaultNode);
          this.buildWbsMetadataForItems(estimateLineItem, defaultNode);
          this.estimateTakeoffFacade.createLineItem(estimateLineItem);

          defaultNodeCopy.deleted = false;
          this.wbsFacade.bulkUpdateNodes([defaultNodeCopy], defaultNodeCopy.forestId, defaultNodeCopy.treeId);
        } else {
          // not a default node copy, so this is a new node which needs to be created
          //when the selected tag doesn't exists, the tag will be created (new node creation), followed by adding the item to EstimateLineItem service
          this.wbsFacade.prepareNodeCreation(node.nodeName);
          this.wbsFacade.lastCreatedNode$
            .pipe(
              filter((createdNode) => createdNode != null),
              take(1)
            )
            .subscribe((createdNode) => {
              this.buildWbsMetadataForItems(estimateLineItem, createdNode);
              this.estimateTakeoffFacade.createLineItem(estimateLineItem);
            });
        }
      }
    } else {
      this.estimateTakeoffFacade.createLineItem(estimateLineItem);
    }
  }

  private buildWbsMetadataForItems(estimateLineItem: EstimateLineItem, node: WbsNode) {
    this.buildWbsMetadata(estimateLineItem, node);
    if (estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        this.buildWbsMetadata(item, node);
      });
    }
  }

  private buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    estimateLineItem.workBreakdown1 = node.nodeName;
    estimateLineItem.wbsMetadata = {};
    estimateLineItem.wbsMetadata['workBreakdown1'] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId,
    };
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
