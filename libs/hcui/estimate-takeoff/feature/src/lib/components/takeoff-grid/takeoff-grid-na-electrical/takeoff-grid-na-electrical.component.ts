import { TakeoffGridConfigFactory } from './../common/takeoff-grid-config-factory';
import { Component, OnInit } from '@angular/core';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-takeoff-grid-na-electrical',
  templateUrl: './takeoff-grid-na-electrical.component.html',
  styleUrls: ['./takeoff-grid-na-electrical.component.scss']
})
export class TakeoffGridNaElectricalComponent extends TakeoffGridBaseComponent implements OnInit {
  constructor(private takeoffGridConfigFactory: TakeoffGridConfigFactory) {
    super();
  }
  ngOnInit() {
    this.gridOptions = this.takeoffGridConfigFactory.getGridOptions(ContentViewType.NAElectrical);
    this.gridOptions.currencySymbol = this.currencySymbol;
  }
}
