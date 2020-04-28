import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { MaterialPricingModel } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-finalmaterialcalculator',
  templateUrl: './finalmaterialcalculator.component.html',
  styleUrls: ['./finalmaterialcalculator.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalmaterialcalculatorComponent implements OnInit {
  _materialPricingModel: MaterialPricingModel;

  @Input() set materialPricingModel(value: MaterialPricingModel){
    if(!this._materialPricingModel || this._materialPricingModel == undefined) {
      this._materialPricingModel = value;
    }
    else {
      this._materialPricingModel.total = value.total;
      this._materialPricingModel.pricedItemsTotalCost = value.pricedItemsTotalCost;
      this._materialPricingModel.quotedItemsTotalCost = value.quotedItemsTotalCost;
      this._materialPricingModel.subtotal = value.subtotal;
    }
  }
  get materialPricingModel(){
    return this._materialPricingModel;
  };

  @Input() currencySymbol$: Observable<string>;
  @Output() materialChanged: EventEmitter<MaterialPricingModel> = new EventEmitter();
  featureFlagData$ = this.licenseFacade.featureFlagData$;

  constructor(private licenseFacade: LicenseFacade) {}

  ngOnInit() {}

  onDataChange(e) {
      this.materialChanged.emit(this.materialPricingModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
