import {
  EstimateLineItem,
  EstimateLineItemService,
  EstimateTakeoffFacade,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { PriceLaborQuantity, ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { StateService } from '../../application-services/state.service';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-add-takeoff-item',
  templateUrl: './add-takeoff-item.component.html',
  styleUrls: ['./add-takeoff-item.component.scss'],
})
export class AddTakeoffItemComponent implements OnInit, OnDestroy {
  alive = true;

  estimateLineItem: EstimateLineItem;
  priceLaborQuantity: PriceLaborQuantity;

  viewType: ContentViewType;
  currencySymbol$ = this.stateService.currencySymbol$;
  isOpen$: Observable<boolean> = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;
  selectedEstimateLineItem$: Observable<EstimateLineItem> = this.estimateTakeoffFacade.getSelectedEstimateLineItem$;

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private contentSearchService: ContentSearchService,
    private estimateLineItemService: EstimateLineItemService,
    private stateService: StateService
  ) {}

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.contentSearchService.events.searchItemAdded$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([selectedEstimateId, addedItem]) => {
        this.estimateLineItemService.createEstimateLineItemFromCatalog(
          addedItem.data.id,
          addedItem.providerKey,
          selectedEstimateId
        );
      });

    this.stateService.contentViewType$.pipe(takeWhile(() => this.alive)).subscribe((viewType) => {
      this.viewType = viewType;
    });

    this.selectedEstimateLineItem$.pipe(takeWhile(() => this.alive)).subscribe((selectedItem) => {
      if (selectedItem) {
        this.estimateLineItem = selectedItem;
        this.updateLaborAndPrice();

        this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
      }
    });
  }

  onQuantityEdited(quantity: number) {
    const { price, labor, priceLaborUnit } = this.priceLaborQuantity;
    this.priceLaborQuantity = { price, labor, quantity, priceLaborUnit };
  }

  onQuantitySubmitted(quantity: number) {
    this.estimateLineItem.quantity = quantity;
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
    this.estimateTakeoffFacade.resetSelectedEstimateLineItem();
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  get contentViewType(): typeof ContentViewType {
    return ContentViewType;
  }

  private updateLaborAndPrice() {
    this.priceLaborQuantity = {
      price: {
        price: this.estimateLineItem.unitPrice,
      },
      labor: {
        labor: this.estimateLineItem.labor,
      },
      quantity: this.estimateLineItem.quantity,
      priceLaborUnit: this.estimateLineItem.priceLaborUnit,
      priceLaborUnitDisplayValue: this.estimateLineItem.priceLaborUnitDisplayValue
    };
  }
}
