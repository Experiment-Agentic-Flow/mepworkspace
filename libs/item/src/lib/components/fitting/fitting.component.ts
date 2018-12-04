import { FittingView, ConfigureItemTenantView } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-fitting',
  templateUrl: './fitting.component.html',
  styleUrls: ['./fitting.component.scss']
})
export class FittingComponent implements OnInit {

  @Input() focusedConfigureItem: ConfigureItemTenantView;
  fittingViewInstance: FittingView[];
  fittingCounter:0;
  constructor() {
    this.validateCallBackFittingNotTaken = this.validateCallBackFittingNotTaken.bind(this);
  }

  ngOnInit() {
  }

  removeFitting() {

  }

  onRemoveFittingSelected(index) {
    this.focusedConfigureItem.fittingView.splice(index, 1);
  }

  fittingNameChanged(fitting: string, index) {
    this.focusedConfigureItem.fittingView[index].id = null;
    this.focusedConfigureItem.fittingView[index].fittingName = fitting;
  }

  validateCallBackFittingNotTaken(e) {
    e.isValid = true;
    this.focusedConfigureItem.fittingView.forEach(x => {
      if (x.fittingName === e.value) {
        this.fittingCounter++;
      }
    });

    if (this.fittingCounter > 1) {
      e.isValid = false;
    }
    else {
      e.isValid = true;
    }
    this.fittingCounter = 0;//reset for next try
    return e.isValid;
  }

}
