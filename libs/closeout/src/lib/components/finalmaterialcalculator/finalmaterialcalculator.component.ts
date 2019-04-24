import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade, MaterialPricingModel } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-finalmaterialcalculator',
  templateUrl: './finalmaterialcalculator.component.html',
  styleUrls: ['./finalmaterialcalculator.component.scss']
})
export class FinalmaterialcalculatorComponent implements OnInit {
  @Input() materialPricingModel: MaterialPricingModel;
  @Output() materialChanged: EventEmitter<MaterialPricingModel> = new EventEmitter();

  constructor() { }

  ngOnInit() {
    // const materialPricingModelSpy = this.materialPricingModel;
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
