import { Component, OnInit } from '@angular/core';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';
import {TakeoffGridNaMechanicalConfig} from './takeoff-grid-na-mechanical.config';

@Component({
  selector: 'mep-takeoff-grid-na-mechanical',
  templateUrl: './takeoff-grid-na-mechanical.component.html',
  styleUrls: ['./takeoff-grid-na-mechanical.component.scss']
})
export class TakeoffGridNaMechanicalComponent extends TakeoffGridBaseComponent implements OnInit {

  constructor(gridConfig: TakeoffGridNaMechanicalConfig) {
    super(gridConfig.options);
  }

  ngOnInit() {
  }

}
