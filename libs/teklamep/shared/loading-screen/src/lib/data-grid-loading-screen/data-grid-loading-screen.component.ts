/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-data-grid-loading-screen',
  templateUrl: './data-grid-loading-screen.component.html',
  styleUrls: ['./data-grid-loading-screen.component.scss']
})
export class DataGridLoadingScreenComponent implements OnInit {
  @Input() numberOfOccurences: number;
  constructor() {}

  ngOnInit() {}
}
