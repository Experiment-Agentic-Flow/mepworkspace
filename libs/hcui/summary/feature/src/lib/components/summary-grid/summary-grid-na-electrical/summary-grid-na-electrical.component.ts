import { Component, OnInit } from '@angular/core';
import { SummaryGridNaElectricalConfig } from './summary-grid-na-electrical.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';

@Component({
  selector: 'mep-summary-grid-na-electrical',
  templateUrl: './summary-grid-na-electrical.component.html',
  styleUrls: ['./summary-grid-na-electrical.component.scss']
})
export class SummaryGridNaElectricalComponent extends SummaryGridBaseComponent implements OnInit {

  constructor(gridConfig: SummaryGridNaElectricalConfig) { super(gridConfig.options) }
  ngOnInit() {
  }

}
