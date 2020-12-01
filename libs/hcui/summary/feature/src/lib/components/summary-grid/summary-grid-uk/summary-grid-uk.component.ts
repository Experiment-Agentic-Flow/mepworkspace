import { Component, OnInit } from '@angular/core';
import { SummaryGridUkConfig } from './summary-grid-uk.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';

@Component({
  selector: 'mep-summary-grid-uk',
  templateUrl: './summary-grid-uk.component.html',
  styleUrls: ['./summary-grid-uk.component.scss']
})
export class SummaryGridUkComponent extends SummaryGridBaseComponent implements OnInit {

  constructor(gridConfig: SummaryGridUkConfig) { 
    super(gridConfig.options);
  }

  ngOnInit() {
  }

}
