import { Component, OnInit } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';
import { TakeoffGridConfigFactory } from './../common/takeoff-grid-config-factory';

@Component({
  selector: 'mep-takeoff-grid-na-mechanical',
  templateUrl: './takeoff-grid-na-mechanical.component.html',
  styleUrls: ['./takeoff-grid-na-mechanical.component.scss']
})
export class TakeoffGridNaMechanicalComponent extends TakeoffGridBaseComponent implements OnInit {
  constructor(private takeoffGridConfigFactory: TakeoffGridConfigFactory) {
    super();
  }
  ngOnInit() {
    this.gridOptions = this.takeoffGridConfigFactory.getGridOptions(ContentViewType.NAMechanical);
    this.gridOptions.currencySymbol = this.currencySymbol;
  }
}
