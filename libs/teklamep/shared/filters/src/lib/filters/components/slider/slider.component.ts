/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit } from '@angular/core';
import { SliderFilter } from '../../models/filter-slider';

@Component({
  selector: 'mep-slider',
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.scss'],
})
export class SliderComponent implements OnInit {
  @Input() filterData: SliderFilter;

  constructor() {}

  ngOnInit(): void {}
}
