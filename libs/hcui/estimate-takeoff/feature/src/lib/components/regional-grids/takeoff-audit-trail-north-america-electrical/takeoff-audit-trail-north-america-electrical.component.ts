import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { DataGridRegion } from '../../../regional-grid-configurations/data-grid-region';
import { TakeoffAuditTrailBaseComponent } from '../takeoff-audit-trail-base/takeoff-audit-trail-base.component';

import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-takeoff-audit-trail-north-america-electrical',
  templateUrl: '../takeoff-audit-trail-base/takeoff-audit-trail-base.component.html',
  styleUrls: ['../takeoff-audit-trail-base/takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailNorthAmericaElectricalComponent extends TakeoffAuditTrailBaseComponent
  implements OnInit, OnDestroy {
  constructor(private dataGridConfigFactory: DataGridConfigFactory, toastService: ToastService, translocoService: TranslocoService) {
    super(toastService, translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.gridConfig = this.dataGridConfigFactory.getGridConfig(DataGridRegion.NAElectrical);
  }

  ngOnDestroy() {
    super.ngOnDestroy();
  }
}
