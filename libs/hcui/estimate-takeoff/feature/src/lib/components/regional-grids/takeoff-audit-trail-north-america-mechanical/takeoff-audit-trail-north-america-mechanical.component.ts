import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridType } from '../../../regional-grid-configurations/data-grid-type';
import { TakeoffAuditTrailBaseComponent } from '../takeoff-audit-trail-base/takeoff-audit-trail-base.component';

@Component({
  selector: 'mep-takeoff-audit-trail-north-america-mechanical',
  templateUrl: './takeoff-audit-trail-north-america-mechanical.component.html',
  styleUrls: ['./takeoff-audit-trail-north-america-mechanical.component.scss']
})
export class TakeoffAuditTrailNorthAmericaMechanicalComponent extends TakeoffAuditTrailBaseComponent implements OnInit {
  constructor(
    public estimatesFacade: EstimatesFacade,
    public dataGridConfigFactory: DataGridConfigFactory,
    public translocoService: TranslocoService
  ) {
    super(estimatesFacade, dataGridConfigFactory, translocoService);
    this.gridConfig = dataGridConfigFactory.getGridConfig(DataGridType.NAMechanical, translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
  }
}
