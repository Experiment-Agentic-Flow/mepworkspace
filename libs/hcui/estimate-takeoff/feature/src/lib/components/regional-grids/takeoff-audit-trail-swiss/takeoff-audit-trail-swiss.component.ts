import { Component, OnInit, OnDestroy } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridRegion } from '../../../regional-grid-configurations/data-grid-region';
import { TakeoffAuditTrailBaseComponent } from '../takeoff-audit-trail-base/takeoff-audit-trail-base.component';

@Component({
  selector: 'mep-takeoff-audit-trail-swiss',
  templateUrl: '../takeoff-audit-trail-base/takeoff-audit-trail-base.component.html',
  styleUrls: ['../takeoff-audit-trail-base/takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailSwissComponent extends TakeoffAuditTrailBaseComponent implements OnInit, OnDestroy {
  constructor(private dataGridConfigFactory: DataGridConfigFactory, toastService: ToastService, translocoService: TranslocoService) {
    super(toastService, translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.gridConfig = this.dataGridConfigFactory.getGridConfig(DataGridRegion.Swiss);
  }

  ngOnDestroy() {
    super.ngOnDestroy();
  }
}
