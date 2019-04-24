import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { LaborPricingModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-finallaborcalculator',
  templateUrl: './finallaborcalculator.component.html',
  styleUrls: ['./finallaborcalculator.component.scss']
})
export class FinallaborcalculatorComponent implements OnInit {
  @Input() laborPricingModel: LaborPricingModel;
  @Output() laborChanged: EventEmitter<LaborPricingModel> = new EventEmitter();
  
  constructor() { }

  ngOnInit() {
   //const laborPricingModelSpy = this.laborPricingModel;
  }
  onDataChange(e){
    this.laborChanged.emit(this.laborPricingModel);
  }

  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
