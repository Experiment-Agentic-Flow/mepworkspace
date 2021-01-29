import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { Component, OnInit } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { filter, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit {
  constructor(private stateService: StateService) {}

  ngOnInit() {}

  onCustomItemFormSubmit(eventObject) {
    const estimateLineItem: EstimateLineItem = eventObject.estimateItem;
    const node: WbsNode = eventObject.node;

    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      if (featureWBS) {
        if (node.id != null) {
          //the selected tag exists
          this.buildWbsMetadata(estimateLineItem, node);
          this.stateService.addEstimateLineItem(estimateLineItem);
        } else {
          //when the selected tag doesn't not exists, the tag will be created (new node) firstly, followed by adding the item to EstimateLineItem service
          this.stateService.prepareWbsNodeCreation(node.nodeName);
          this.stateService.wbsLastCreatedNode$
            .pipe(
              filter((createdNode) => createdNode != null),
              take(1)
            )
            .subscribe((createdNode) => {
              this.buildWbsMetadata(estimateLineItem, createdNode);
              this.stateService.addEstimateLineItem(estimateLineItem);
            });
        }
      } else {
        this.stateService.addEstimateLineItem(estimateLineItem);
      }
    });
  }

  private buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    const TREE_KEY: string = 'mepwbsbase';
    estimateLineItem[`${TREE_KEY}${node.treeId}`] = node.nodeName;
    estimateLineItem.wbsMetadata[`${TREE_KEY}${node.treeId}`] = {
      nodeId: node.id,
      forestId: node.forestId,
    };
  }
}
