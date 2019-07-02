import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MaterialPricingModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finalmaterialcalculator',
  templateUrl: './finalmaterialcalculator.component.html',
  styleUrls: ['./finalmaterialcalculator.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalmaterialcalculatorComponent implements OnInit {
  @Input() materialPricingModel: MaterialPricingModel;
  @Output() materialChanged: EventEmitter<MaterialPricingModel> = new EventEmitter();
  
  constructor() { }

  ngOnInit() {
  }
  
  onDataChange(e) {
    this.materialChanged.emit(this.materialPricingModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
