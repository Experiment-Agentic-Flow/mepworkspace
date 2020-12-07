import { TakeoffAuditTrailBaseComponent } from './../takeoff-audit-trail-base/takeoff-audit-trail-base.component';
import { Component, OnInit } from '@angular/core';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridRegion } from '../../../regional-grid-configurations/data-grid-region';
import { GridConfig } from '../../../models/grid-config';

@Component({
  selector: 'mep-takeoff-audit-trail-uk',
  templateUrl: '../takeoff-audit-trail-base/takeoff-audit-trail-base.component.html',
  styleUrls: ['../takeoff-audit-trail-base/takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailUkComponent extends TakeoffAuditTrailBaseComponent implements OnInit {
  gridConfig: GridConfig;

  constructor(private dataGridConfigFactory: DataGridConfigFactory) {
    super();
  }

  ngOnInit() {
    super.ngOnInit();
    this.gridConfig = this.dataGridConfigFactory.getGridConfig(DataGridRegion.UK);
  }
}
