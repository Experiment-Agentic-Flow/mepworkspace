import { TakeoffGridUkConfig } from './takeoff-grid-uk.config';
import { Component, OnInit } from '@angular/core';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';

@Component({
  selector: 'mep-takeoff-grid-uk',
  templateUrl: './takeoff-grid-uk.component.html',
  styleUrls: ['./takeoff-grid-uk.component.scss']
})
export class TakeoffGridUkComponent extends TakeoffGridBaseComponent implements OnInit {
  constructor(gridConfig: TakeoffGridUkConfig) {
    super(gridConfig.options);
  }

  ngOnInit() {}
}
