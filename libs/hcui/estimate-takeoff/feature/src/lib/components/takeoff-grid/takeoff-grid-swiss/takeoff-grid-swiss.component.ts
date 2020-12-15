import { TakeoffGridSwissConfig } from './takeoff-grid-swiss.config';
import { Component, OnInit } from '@angular/core';
import { TakeoffGridBaseComponent } from '../common/takeoff-grid-base.component';

@Component({
  selector: 'mep-takeoff-grid-swiss',
  templateUrl: './takeoff-grid-swiss.component.html',
  styleUrls: ['./takeoff-grid-swiss.component.scss']
})
export class TakeoffGridSwissComponent extends TakeoffGridBaseComponent implements OnInit {
  constructor(gridConfig: TakeoffGridSwissConfig) {
    super(gridConfig.options);
  }

  ngOnInit() {}
}
