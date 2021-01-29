import { EstimateLineItem, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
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
      catalogNumber: 'WA180',
      itemDescription: 'test',
      discountMultiplier: 0,
      labor: 5,
      laborTotal: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1 EACH',
      size: '22X4mm',
      netPrice: 10,
      quantity: 2,
      unitPrice: 0
    };

    this.priceLaborQuantity = {
      price: {
        price: this.estimateLineItem.netPrice
      },
      labor: {
        labor: this.estimateLineItem.labor
      },
      quantity: this.estimateLineItem.quantity,
      priceLaborUnit: this.estimateLineItem.priceLaborUnit,
      priceLaborUnitDisplayValue: this.estimateLineItem.priceLaborUnitDisplayValue
    };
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
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  get dataGridRegion(): typeof DataGridRegion {
    return DataGridRegion;
  }
}
