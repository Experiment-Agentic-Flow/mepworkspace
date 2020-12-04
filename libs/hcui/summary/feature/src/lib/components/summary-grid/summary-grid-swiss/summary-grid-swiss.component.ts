import { Component, OnInit } from '@angular/core';
import { SummaryGridSwissConfig } from './summary-grid-swiss.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';

@Component({
  selector: 'mep-summary-grid-swiss',
  templateUrl: './summary-grid-swiss.component.html',
  styleUrls: ['./summary-grid-swiss.component.scss']
})
export class SummaryGridSwissComponent extends SummaryGridBaseComponent implements OnInit {

  constructor(gridConfig: SummaryGridSwissConfig) { super(gridConfig.options) }

  ngOnInit() {
  }
}
