import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TakeoffItemBasicDetail } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-duplicate-item',
  templateUrl: './takeoff-duplicate-item.component.html',
  styleUrls: ['./takeoff-duplicate-item.component.scss'],
})
export class TakeoffDuplicateItemComponent implements OnInit {
  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Input() duplicateItem: EstimateLineItem;
  @Input() topPosition: string;

  itemDetails: TakeoffItemBasicDetail;
  priceLabor: PriceLaborQuantity
  currencySymbol$: Observable<string>

  constructor(private stateService: StateService) {
  }

  ngOnChanges(changes) {
    if(changes.duplicateItem && changes.duplicateItem.currentValue) {
      this.mapItemDetails(changes.duplicateItem.currentValue);
      this.mapItemPriceLabor(changes.duplicateItem.currentValue);
    }
  }

  ngOnInit(): void {
    this.currencySymbol$ = this.stateService.currencySymbol$
  }

  onCancelButtonClicked() {
    this.closePanel();
  }

  onDuplicateButtonClicked() {

  }

  onSliderPanelClosed() {
    this.closePanel();
  }

  private closePanel() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }
  
  private mapItemDetails(item: EstimateLineItem) {
    this.itemDetails =  {
      description: item.itemDescription,
      catalogNumber: item.catalogNumber,
      size: item.sizeString,
    };
  }

  private mapItemPriceLabor(item: EstimateLineItem) {
    this.priceLabor = {
      price: {
        price: item.unitPrice,
        totalPrice: item.priceTotal,
      },
      labor: {
        labor: item.labor,
        totalLabor: item.laborTotal,
      },
      quantity: item.quantity,
      priceLaborUnit: item.priceLaborUnit,
      priceLaborUnitDisplayValue: item.priceLaborUnitDisplayValue,
    }
  }
}
