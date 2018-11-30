import { FittingView, ConfigureItemTenantView } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-fitting',
  templateUrl: './fitting.component.html',
  styleUrls: ['./fitting.component.scss']
})
export class FittingComponent implements OnInit {

  @Input() focusedConfigureItem: ConfigureItemTenantView;
  @Output() fittingChanged: EventEmitter<any> = new EventEmitter();
  fittingViewInstance: FittingView[];
  constructor() { }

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

   
}
