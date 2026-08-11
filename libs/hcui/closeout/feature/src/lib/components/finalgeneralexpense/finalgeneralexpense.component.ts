import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { GeneralExpensePricingModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-finalgeneralexpense',
  templateUrl: './finalgeneralexpense.component.html',
  styleUrls: ['./finalgeneralexpense.component.scss', '../finalmaster/finalmaster.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinalgeneralexpenseComponent implements OnInit {
  @Input() generalExpensePricingModel: GeneralExpensePricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Input() isV2Estimate: boolean;
  @Output() generalExpenseChanged: EventEmitter<GeneralExpensePricingModel> = new EventEmitter();

  constructor(private closeoutFacade: CloseoutFacade) {}

  ngOnInit() {}

  onDataChange(e) {
    this.generalExpenseChanged.emit(this.generalExpensePricingModel);
  }

  onViewGeneralExpense() {
    this.closeoutFacade.setCloseoutNavModel({ startTab: 'ge', subSection: null });
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector('.dx-texteditor-input');
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
