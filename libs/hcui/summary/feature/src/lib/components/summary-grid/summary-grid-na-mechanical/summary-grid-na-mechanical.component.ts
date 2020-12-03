import { Component, OnInit } from '@angular/core';
import { SummaryGridNaMechanicalConfig } from './summary-grid-na-mechanical.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';

@Component({
  selector: 'mep-summary-grid-na-mechanical',
  templateUrl: './summary-grid-na-mechanical.component.html',
  styleUrls: ['./summary-grid-na-mechanical.component.scss']
})
export class SummaryGridNaMechanicalComponent extends SummaryGridBaseComponent implements OnInit {
  constructor(gridConfig: SummaryGridNaMechanicalConfig) {
    super(gridConfig.options);
  }

  ngOnInit() {}
}
