/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  constructor() {}
  categories = new Array<FilterItem>();
  manufacturers = new Array<FilterItem>();
  diameters = new Array<FilterItem>();

  ngOnInit() {}
}
