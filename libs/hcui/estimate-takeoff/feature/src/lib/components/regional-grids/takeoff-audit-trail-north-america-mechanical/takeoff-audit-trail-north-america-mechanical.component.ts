import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridType } from '../../../regional-grid-configurations/data-grid-type';
import { TakeoffAuditTrailBaseComponent } from '../takeoff-audit-trail-base/takeoff-audit-trail-base.component';
import { GridConfig } from '../../../models/grid-config';

@Component({
  selector: 'mep-takeoff-audit-trail-north-america-mechanical',
  templateUrl: './takeoff-audit-trail-north-america-mechanical.component.html',
  styleUrls: ['./takeoff-audit-trail-north-america-mechanical.component.scss']
})
export class TakeoffAuditTrailNorthAmericaMechanicalComponent extends TakeoffAuditTrailBaseComponent implements OnInit {
  gridConfig: GridConfig;

  constructor(
    protected estimatesFacade: EstimatesFacade,
    private dataGridConfigFactory: DataGridConfigFactory,
    private translocoService: TranslocoService
  ) {
    super(estimatesFacade);
  }

  ngOnInit() {
    super.ngOnInit();
    this.gridConfig = this.dataGridConfigFactory.getGridConfig(DataGridType.NAMechanical, this.translocoService);
  }
}
