import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MaterialPricingModel, LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-finalmaterialcalculator',
  templateUrl: './finalmaterialcalculator.component.html',
  styleUrls: ['./finalmaterialcalculator.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalmaterialcalculatorComponent implements OnInit {
  @Input() materialPricingModel: MaterialPricingModel;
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
