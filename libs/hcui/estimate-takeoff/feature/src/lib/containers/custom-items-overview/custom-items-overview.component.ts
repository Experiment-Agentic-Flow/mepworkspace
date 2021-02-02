import { Observable } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  EstimateLineItem,
  EstimateLineItemService,
  FilterOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, from } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ToastService } from '@hcworkspace/utils-common';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  isAlive = true;
  filter: FilterOptions;
  isCustomItemSubmitted$: Observable<boolean>;
  newItemRequest$: Observable<any>;

  constructor(
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService,
    private toastService: ToastService
  ) {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = {
          estimateId: selectedEstimateId,
          catalog: 'Custom',
        };
        this.itemsDataSource = this.estimateLineItemService.loadItems(this.itemsDataSource, accessToken, this.filter);
      });

    this.isCustomItemSubmitted$ = this.estimateLineItemService.isCustomItemSubmitted$;
  }

  ngOnInit() {}

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    const estimateLineItem: EstimateLineItem = eventObject.estimateItem;
    const node: WbsNode = eventObject.node;

    this.stateService.featureWBS$.pipe(take(1)).subscribe((featureWBS) => {
      if (featureWBS) {
        if (node.id == null && node.nodeName == null) {
          //no tag has been selected
          this.addEstimateLineItem(estimateLineItem);
        } else if (node.id != null) {
          //the selected tag exists
          this.buildWbsMetadata(estimateLineItem, node);
          this.addEstimateLineItem(estimateLineItem);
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
              this.addEstimateLineItem(estimateLineItem);
            });
        }
      } else {
        this.addEstimateLineItem(estimateLineItem);
      }
    });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  private addEstimateLineItem(estimateItem: EstimateLineItem) {
    this.newItemRequest$ = from(this.itemsDataSource.store().insert(estimateItem));
    this.newItemRequest$.pipe(take(1)).subscribe((result: EstimateLineItem) => {
      if (result && result.id) {
        this.itemsDataSource.reload();
      } else {
        this.toastService.createToast('There was a server error and takeoff item result is not valid!', 'error');
      }
      this.estimateLineItemService.updateCustomItemSubmittedSource(true);
    });
  }

  private buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    if (node == null) {
      return;
    }
    const TREE_KEY: string = 'mepwbsbase';
    estimateLineItem[`${TREE_KEY}${node.treeId}`] = node.nodeName;
    estimateLineItem.wbsMetadata[`${TREE_KEY}${node.treeId}`] = {
      nodeId: node.id,
      forestId: node.forestId,
    };
  }
}
