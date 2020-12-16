import { Component, OnInit } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';
import { TakeoffGridConfigFactory } from '../common/takeoff-grid-config-factory';

@Component({
  selector: 'mep-takeoff-grid-uk',
  templateUrl: './takeoff-grid-uk.component.html',
  styleUrls: ['./takeoff-grid-uk.component.scss']
})
export class TakeoffGridUkComponent extends TakeoffGridBaseComponent implements OnInit {
  constructor(private takeoffGridConfigFactory: TakeoffGridConfigFactory) {
    super();
  }
  ngOnInit() {
    this.gridOptions = this.takeoffGridConfigFactory.getGridOptions(ContentViewType.UK);
    this.gridOptions.currencySymbol = this.currencySymbol;
  }
}
