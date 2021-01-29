import { TakeoffAuditTrailBaseComponent } from './../takeoff-audit-trail-base/takeoff-audit-trail-base.component';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridRegion } from '../../../regional-grid-configurations/data-grid-region';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-takeoff-audit-trail-uk',
  templateUrl: '../takeoff-audit-trail-base/takeoff-audit-trail-base.component.html',
  styleUrls: ['../takeoff-audit-trail-base/takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailUkComponent extends TakeoffAuditTrailBaseComponent implements OnInit, OnDestroy {
  constructor(private dataGridConfigFactory: DataGridConfigFactory, toastService: ToastService, translocoService: TranslocoService) {
    super(toastService, translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
    this.gridConfig = this.dataGridConfigFactory.getGridConfig(DataGridRegion.UK);
  }

  ngOnDestroy() {
    super.ngOnDestroy();
  }
}
