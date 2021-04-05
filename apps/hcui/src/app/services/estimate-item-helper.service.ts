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

  public addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode) {
    if (this.featureWbs) {
      if (node.id == null && node.nodeName == null) {
        //no tag has been selected
        this.wbsFacade.setLastUserWbsNode(null);
        this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
      } else if (node.id != null) {
        //the selected tag exists
        this.buildItemWbsMetadata(estimateLineItem, node);
        this.wbsFacade.setLastUserWbsNode(node);
        if(estimateLineItem.isAssembly) {
          estimateLineItem.children.forEach((estimateItem) => {
            this.buildItemWbsMetadata(estimateItem, node);
          })
        }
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
            this.buildItemWbsMetadata(estimateLineItem, createdNode);
            if(estimateLineItem.isAssembly) {
              estimateLineItem.children.forEach((estimateItem) => {
                this.buildItemWbsMetadata(estimateItem, createdNode);
              });
            }
            this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
          });
      }
    } else {
      this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
    }
  }

  public buildItemWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    const TREE_KEY = 'mepwbsbase';
    estimateLineItem[`${TREE_KEY}${node.treeId}`] = node.nodeName;
    estimateLineItem.wbsMetadata = {};
    estimateLineItem.wbsMetadata[`${TREE_KEY}${node.treeId}`] = {
      nodeId: node.id,
      forestId: node.forestId,
    };
  }
}
