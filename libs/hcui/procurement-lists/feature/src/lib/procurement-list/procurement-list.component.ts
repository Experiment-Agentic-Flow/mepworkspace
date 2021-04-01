import { Component, OnInit } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'hcworkspace-procurement-list',
  templateUrl: './procurement-list.component.html',
  styleUrls: ['./procurement-list.component.scss'],
})
export class ProcurementListComponent implements OnInit {
  gridOptions: MEPGridOptions;

  constructor() {
    this.gridOptions = defaultMEPGridOptions;
  }

  ngOnInit(): void {}
}
