/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { TableData } from '../../models/tableData.model';

@Component({
  selector: 'mep-hangers-distribution',
  templateUrl: './distribution.component.html',
  styleUrls: ['./distribution.component.scss']
})
export class DistributionComponent implements OnInit {
  tableData: Array<TableData> = [
    { diameter: 30, maximalDistance: 1 },
    { diameter: 40, maximalDistance: 2 },
    { diameter: 50, maximalDistance: 3 },
    { diameter: 60, maximalDistance: 4 },
    { diameter: 70, maximalDistance: 5 }
  ];

  constructor() {}

  ngOnInit() {
    //this.getTableData();
  }

  getTableData() {
    //HTTP GET ON SERVICE FOR THE TABLE DATA
    //tableData = result;
  }
}
