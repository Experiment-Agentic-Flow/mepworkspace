import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { MaterialPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-finalmaterialcalculator',
  templateUrl: './finalmaterialcalculator.component.html',
  styleUrls: ['./finalmaterialcalculator.component.scss', '../finalmaster/finalmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinalmaterialcalculatorComponent implements OnInit {
  _materialPricingModel: MaterialPricingModel;

  @Input() set materialPricingModel(value: MaterialPricingModel) {
    if (!this._materialPricingModel || this._materialPricingModel == undefined) {
      this._materialPricingModel = value;
    } else {
      this._materialPricingModel.total = value.total;
      this._materialPricingModel.pricedItemsTotalCost = value.pricedItemsTotalCost;
      this._materialPricingModel.quotedItemsTotalCost = value.quotedItemsTotalCost;
      this._materialPricingModel.subtotal = value.subtotal;
    }
  }
  get materialPricingModel() {
    return this._materialPricingModel;
  }

  @Input() currencySymbol$: Observable<string>;
  @Output() materialChanged: EventEmitter<MaterialPricingModel> = new EventEmitter();
  featureFlagData$ = this.featureFlagApi.featureFlagData$;

  constructor(private featureFlagApi: FeatureFlagsApi) {}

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
