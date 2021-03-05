import { BehaviorSubject } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RequestOptions, EstimateLineItemService, FilterOptions, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, from } from 'rxjs';
import { filter, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  isAlive = true;
  isCustomItemSubmitted$: Observable<boolean>;
  isCustomItemSpinnerVisible$: Observable<boolean>;

  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  currencySymbol$: Observable<string>;
  featureWbs: boolean;
  wbsNodes$: Observable<WbsNode[]>;
  selectedEstimateId: string;

  selectedCustomItem: EstimateLineItem;
  viewType$ = this.stateService.contentViewType$;
  isTakeoffItemSliderOpened = false;
  shouldDeselectRow = new BehaviorSubject(false);
  constructor(private stateService: StateService, private estimateItemService: EstimateLineItemService, private estimateTakeoffFacade: EstimateTakeoffFacade, private toastService: ToastService,
    private translocoService: TranslocoService) {}

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter: FilterOptions = {
          estimateId: selectedEstimateId,
          catalog: 'Custom',
        };
        const requestOptions: RequestOptions = {
          filterOptions: filter,
          distinctBy: 'ItemId',
        };
        this.itemsDataSource = this.estimateItemService.loadItems(this.itemsDataSource, accessToken, requestOptions);
        this.selectedEstimateId = selectedEstimateId;
      });

    this.stateService.featureWBS$.pipe(takeWhile(() => this.isAlive)).subscribe((featureWBS) => {
      this.featureWbs = featureWBS;
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
      }
    });

    this.isCustomItemSubmitted$ = this.estimateItemService.isCustomItemSubmitted$;
    this.isCustomItemSpinnerVisible$ = this.estimateItemService.isCustomItemSpinnerVisible$;
    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.estimateIndustry$ = this.stateService.estimateIndustry$;
  }

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem; node: WbsNode }) {
    this.estimateItemService.updateCustomItemSpinnerSource(true);
    const estimateLineItem: EstimateLineItem = eventObject.estimateItem;
    const node: WbsNode = eventObject.node;

    if (this.featureWbs) {
      if (node.id == null && node.nodeName == null) {
        //no tag has been selected
        this.addEstimateLineItem(estimateLineItem);
      } else if (node.id != null) {
        //the selected tag exists
        this.buildWbsMetadata(estimateLineItem, node);
        this.addEstimateLineItem(estimateLineItem);
      } else {
        //when the selected tag doesn't exists, the tag will be created (new node creation), followed by adding the item to EstimateLineItem service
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
  }

  onAddTakeoffItemSubmitted(eventObject: { estimateItem: EstimateLineItem; node: WbsNode} ) {
    const estimateTakeoffItem: EstimateLineItem = {
      id: null,
      catalog: null,
      catalogNumber: null,
      itemDescription: null,
      discountMultiplier: null,
      estimateId: null,
      itemId: null,
      itemType: null,
      labor: null,
      laborTotal: null,
      manufacturer: null,
      material: null,
      measureType: null,
      netPrice: null,
      priceLaborUnit: null,
      priceLaborUnitDisplayValue: null,
      priceTotal: null,
      sizeString: null,
      sizes: null,
      unitPrice: null,
      quantity: null,
      wbsMetadata: null
    };

    const estimateLineItem: EstimateLineItem = eventObject.estimateItem;
    const node: WbsNode = eventObject.node;

    Object.keys(estimateTakeoffItem).forEach((key) => (estimateTakeoffItem[key] = estimateLineItem[key]));
    //id and wbsMetadata must be reset for the newly created custom-item
    estimateTakeoffItem.wbsMetadata = {};
    estimateTakeoffItem.id = null;

    if (this.featureWbs) {
      this.estimateTakeoffFacade.handleEstimateLineItemCreationWithWbs(estimateTakeoffItem, node);
      this.stateService.wbsLastCreatedNode$
      .pipe(
        filter((createdNode) => createdNode != null),
        take(1)
      )
      .subscribe((createdNode) => {
        this.estimateTakeoffFacade.buildWbsMetadataForEstimateLineItemCreation(estimateTakeoffItem, createdNode);
      });
    } else {
      this.estimateTakeoffFacade.createEstimateLineItem(estimateTakeoffItem);
    }

    this.isTakeoffItemSliderOpened = false;
    this.shouldDeselectRow.next(true);
  }

  onCustomItemSelected(rowEventObject) {
    this.isTakeoffItemSliderOpened = true;
    this.selectedCustomItem = rowEventObject;
    this.selectedCustomItem.quantity = null;
    this.selectedCustomItem.wbsMetadata = null;
  }

  onCancelForm() {
    this.isTakeoffItemSliderOpened = false;
    this.shouldDeselectRow.next(true);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  private addEstimateLineItem(estimateItem: EstimateLineItem) {
    const newItemRequest$ = from(this.itemsDataSource.store().insert(estimateItem));
    newItemRequest$.pipe(take(1)).subscribe((result: EstimateLineItem) => {
      if (result && result.id) {
        this.itemsDataSource.reload();
        this.estimateItemService.updateCustomItemSubmittedSource(true);
        this.estimateItemService.updateCustomItemSpinnerSource(false);
        const itemDescription = result.itemDescription;
        this.toastService.success(this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription }));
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
