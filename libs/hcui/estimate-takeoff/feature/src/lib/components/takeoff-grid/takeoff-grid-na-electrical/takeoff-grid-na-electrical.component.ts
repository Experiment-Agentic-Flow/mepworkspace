import { Component, OnInit } from '@angular/core';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';
import { TakeoffGridNaElectricalConfig } from './takeoff-grid-na-electrical.config';

@Component({
  selector: 'mep-takeoff-grid-na-electrical',
  templateUrl: './takeoff-grid-na-electrical.component.html',
  styleUrls: ['./takeoff-grid-na-electrical.component.scss']
})
export class TakeoffGridNaElectricalComponent extends TakeoffGridBaseComponent implements OnInit {

  constructor(gridConfig: TakeoffGridNaElectricalConfig) {
    super(gridConfig.options);
  }

  ngOnInit() {
  }

}
