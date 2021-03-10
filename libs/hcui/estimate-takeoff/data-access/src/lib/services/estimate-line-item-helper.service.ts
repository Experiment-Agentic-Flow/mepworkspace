import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { filter, take } from 'rxjs/operators';
import { StateService } from 'libs/hcui/estimate-takeoff/feature/src/lib/application-services/state.service';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';

@Injectable({
  providedIn: 'root',
})
export class EstimateLineItemHelper {
  featureWbs: boolean;

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade, private stateService: StateService) {
    this.stateService.featureWBS$.pipe().subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
    });
  }

  public addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode) {
    if (this.featureWbs) {
      if (node.id == null && node.nodeName == null) {
        //no tag has been selected
        this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
      } else if (node.id != null) {
        //the selected tag exists
        this.buildItemWbsMetadata(estimateLineItem, node);
        this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
      } else {
        //when the selected tag doesn't exists, the tag will be created (new node creation), followed by adding the item to EstimateLineItem service
        this.stateService.prepareWbsNodeCreation(node.nodeName);
        this.stateService.wbsLastCreatedNode$
          .pipe(
            filter((createdNode) => createdNode != null),
            take(1)
          )
          .subscribe((createdNode) => {
            this.buildItemWbsMetadata(estimateLineItem, createdNode);
            this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
          });
      }
    } else {
      this.estimateTakeoffFacade.createEstimateLineItem(estimateLineItem);
    }
  }

  public buildItemWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    const TREE_KEY: string = 'mepwbsbase';
    estimateLineItem[`${TREE_KEY}${node.treeId}`] = node.nodeName;
    estimateLineItem.wbsMetadata = {};
    estimateLineItem.wbsMetadata[`${TREE_KEY}${node.treeId}`] = {
      nodeId: node.id,
      forestId: node.forestId,
    };
  }
}
