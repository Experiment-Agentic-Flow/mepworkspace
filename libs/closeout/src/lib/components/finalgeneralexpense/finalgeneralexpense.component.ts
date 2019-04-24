import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { GeneralExpensePricingModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finalgeneralexpense',
  templateUrl: './finalgeneralexpense.component.html',
  styleUrls: ['./finalgeneralexpense.component.scss']
})
export class FinalgeneralexpenseComponent implements OnInit {
  @Input() generalExpensePricingModel: GeneralExpensePricingModel;
  @Output() generalExpenseChanged: EventEmitter<GeneralExpensePricingModel> = new EventEmitter();
  constructor() { }

  ngOnInit() {
   // const spyygeneralExpensePricingModel = this.generalExpensePricingModel;
  }

  onDataChange(e) {
    this.generalExpenseChanged.emit(this.generalExpensePricingModel);
  }

  onViewGeneralExpense(){
    
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
