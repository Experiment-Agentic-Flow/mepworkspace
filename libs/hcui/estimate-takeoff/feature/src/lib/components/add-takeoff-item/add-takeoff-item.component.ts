import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { EstimateLineItem } from '../../models/estimate-line-item';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { StateService } from '../../application-services/state.service';
import { DataGridRegion } from '../../regional-grid-configurations/data-grid-region';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-add-takeoff-item',
  templateUrl: './add-takeoff-item.component.html',
  styleUrls: ['./add-takeoff-item.component.scss']
})
export class AddTakeoffItemComponent implements OnInit, OnDestroy {
  alive = true;

  estimateLineItem: EstimateLineItem;
  priceLaborQuantity: PriceLaborQuantity;
  region: DataGridRegion;


  currencySymbol$ = this.stateService.currencySymbol$;
  isOpen$: Observable<boolean> = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private contentSearchService: ContentSearchService,
    private stateService: StateService
  ) {}

  ngOnInit() {
    this.contentSearchService.events.searchItemAdded$.subscribe(() => {
      //with this observable we can get the item from content search and convert it to a model we can use later on
      this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
    });

    this.stateService.region$.pipe(takeWhile(() => this.alive)).subscribe(region => {
      this.region = region;
    });

    // this is used for testing purposed so QA can be done on develop
    // once the task to integrate the value from search is done, this can be removed
    this.estimateLineItem = <EstimateLineItem>{
      id: 'test',
      estimateId: 'test',
      itemId: 'test',
      catalogueNumber: 'WA180',
      itemName: 'test',
      discountMultiplier: 0,
      labor: 5,
      laborTotal: 0,
      laborUnits: 'test',
      netPrice: 10,
      pricePerUnit: 'Ft',
      quantity: 2,
      sizeId: '6',
      unitLabor: 'test',
      unitPrice: 0
    };

    this.priceLaborQuantity = {
      price: {
        price: this.estimateLineItem.netPrice,
        priceLaborUnit: this.estimateLineItem.unitLabor
      },
      labor: {
        labor: this.estimateLineItem.labor,
        priceLaborUnit: this.estimateLineItem.laborUnits
      },
      quantity: this.estimateLineItem.quantity
    };
  }

  onQuantityEdited(quantity: number) {
    const price = { ...this.priceLaborQuantity.price };
    const labor = { ...this.priceLaborQuantity.labor };

    this.priceLaborQuantity = { price, labor, quantity };
  }

  onQuantitySubmitted(quantity: number) {
    this.estimateLineItem.quantity = quantity;
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
  }

  onCancelForm() {
    this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(false);
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  get dataGridRegion(): typeof DataGridRegion {
    return DataGridRegion;
  }
}
