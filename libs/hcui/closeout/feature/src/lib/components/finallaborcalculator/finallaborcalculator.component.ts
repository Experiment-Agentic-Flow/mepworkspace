import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Observable } from 'rxjs';
import { LaborPricingModel } from '@hcworkspace/hcui/closeout/data-access';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

@Component({
  selector: 'mep-finallaborcalculator',
  templateUrl: './finallaborcalculator.component.html',
  styleUrls: ['./finallaborcalculator.component.scss', '../finalmaster/finalmaster.component.scss'],
  standalone: false
})
export class FinallaborcalculatorComponent implements OnInit {
  _laborPricingModel: LaborPricingModel;
  @Input() isV2Estimate: boolean;

  @Input() set laborPricingModel(value: LaborPricingModel){
    if(!this._laborPricingModel || this._laborPricingModel == undefined) {
      this._laborPricingModel = value;
    }
    else {
      this._laborPricingModel.total = value.total;
      this._laborPricingModel.breakdownFactoringTotalCost = value.breakdownFactoringTotalCost;
      this._laborPricingModel.directLaborTotalCost = value.directLaborTotalCost;
      this._laborPricingModel.indirectLaborTotalCost = value.indirectLaborTotalCost;
      this._laborPricingModel.subtotal = value.subtotal;
    }
  }
  get laborPricingModel(){
    return this._laborPricingModel;
  };
  @Input() currencySymbol$: Observable<string>;
  @Output() laborChanged: EventEmitter<LaborPricingModel> = new EventEmitter();
  featureFlagData$ = this.stateService.featureFlagData$;

  constructor(private stateService: CloseoutStateService) {}

  ngOnInit() {}

  onDataChange(e) {
      this.laborChanged.emit(this.laborPricingModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
