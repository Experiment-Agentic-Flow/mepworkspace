import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { GeneralExpensePricingModel } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-finalgeneralexpense',
  templateUrl: './finalgeneralexpense.component.html',
  styleUrls: ['./finalgeneralexpense.component.scss', '../finalmaster/finalmaster.component.scss']
})

export class FinalgeneralexpenseComponent implements OnInit {
  @Input() generalExpensePricingModel: GeneralExpensePricingModel;
  @Input() currencySymbol$: Observable<string>;
  @Output() generalExpenseChanged: EventEmitter<GeneralExpensePricingModel> = new EventEmitter();

  constructor(private router: Router) { }

  ngOnInit() {
  }

  onDataChange(e) {
    this.generalExpenseChanged.emit(this.generalExpensePricingModel);
  }

  onViewGeneralExpense(){
    this.router.navigate(['/closeout'], { queryParams: { startTab: 'ge' } });
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
