import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { filter, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EstimateItemHelper {
  // This a shared service used in HcuiGraphicalTakeoffFeatureModule and HcuiEstimateTakeoffFeatureModule.
  // This service depends on EstimateTakeoffFacade, WbsFacade and LicenseFacade.
  // It was placed in the app in order to avoid circular dependecies.
  featureWbs: boolean;

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private wbsFacade: WbsFacade,
    private licenseFacade: LicenseFacade
  ) {
    this.licenseFacade.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
    });
  }

  // This method it's used to create an estimate line item with/without a wbs node:
  // - If a wbs node wasn't selected for an estimate line item, setLastUserWbsNode is called to save in state that no node has been selected. After this call, createEstimateLineItem is called in order to save the estimate line item into the database.
  // - If an existing wbs node was selected, setLastUserWbsNode is called to save in state the node that has been selected. After this call, the selected node is added to the estimate line item and createEstimateLineItem is called to save the estimate line item into the database.
  // - If the selected wbs node doesn't exists, it's created and saved in state. After this calls, createEstimateLineItem is called to save the estimate line item into the database.
  // The setLastUserWbsNode sets the last used wbs node in order to have it selected in the work breakdown dropdown, for all the sliders.
  public addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode) {
    if (this.featureWbs) {
      if (node.id == null && node.nodeName == null) {
        //no tag has been selected
        this.wbsFacade.setLastUserWbsNode(null);
        this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
      } else if (node.id != null) {
        //the selected tag exists
        this.wbsFacade.setLastUserWbsNode(node);
        this.buildWbsMetadataForItems(estimateLineItem, node);
        this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
      } else {
        //when the selected tag doesn't exists, the tag will be created (new node creation), followed by adding the item to EstimateLineItem service
        this.wbsFacade.prepareNodeCreation(node.nodeName);
        this.wbsFacade.lastCreatedNode$
          .pipe(
            filter((createdNode) => createdNode != null),
            take(1)
          )
          .subscribe((createdNode) => {
            this.buildWbsMetadataForItems(estimateLineItem, createdNode);
            this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
          });
      }
    } else {
      this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
    }
  }

  private buildWbsMetadataForItems(estimateLineItem: EstimateLineItem, node: WbsNode) {
    this.buildWbsMetadata(estimateLineItem, node);
    if(estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        this.buildWbsMetadata(item, node);
      });
    }
  }
  public buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    estimateLineItem.workBreakdown1 = node.nodeName;
    estimateLineItem.wbsMetadata = {};
    estimateLineItem.wbsMetadata['workBreakdown1'] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId
    };
  }
}
