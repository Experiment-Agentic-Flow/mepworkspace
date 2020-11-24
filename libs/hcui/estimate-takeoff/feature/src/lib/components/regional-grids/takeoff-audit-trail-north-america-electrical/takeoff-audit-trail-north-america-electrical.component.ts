import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { DataGridRegion } from '../../../regional-grid-configurations/data-grid-region';
import { TakeoffAuditTrailBaseComponent } from '../takeoff-audit-trail-base/takeoff-audit-trail-base.component';

@Component({
  selector: 'mep-takeoff-audit-trail-north-america-electrical',
  templateUrl: '../takeoff-audit-trail-base/takeoff-audit-trail-base.component.html',
  styleUrls: ['../takeoff-audit-trail-base/takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailNorthAmericaElectricalComponent extends TakeoffAuditTrailBaseComponent
  implements OnInit, OnDestroy {
  constructor(private dataGridConfigFactory: DataGridConfigFactory) {
    super();
  }

  ngOnInit() {
    super.ngOnInit();
    this.gridConfig = this.dataGridConfigFactory.getGridConfig(DataGridRegion.NAElectrical);
  }

  ngOnDestroy() {
    super.ngOnDestroy();
  }
}
