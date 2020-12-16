import { Component, OnInit } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';
import { TakeoffGridConfigFactory } from '../common/takeoff-grid-config-factory';

@Component({
  selector: 'mep-takeoff-grid-swiss',
  templateUrl: './takeoff-grid-swiss.component.html',
  styleUrls: ['./takeoff-grid-swiss.component.scss']
})
export class TakeoffGridSwissComponent extends TakeoffGridBaseComponent implements OnInit {
  constructor(private takeoffGridConfigFactory: TakeoffGridConfigFactory) {
    super();
  }
  ngOnInit() {
    this.gridOptions = this.takeoffGridConfigFactory.getGridOptions(ContentViewType.Swiss);
    this.gridOptions.currencySymbol = this.currencySymbol;
  }
}
