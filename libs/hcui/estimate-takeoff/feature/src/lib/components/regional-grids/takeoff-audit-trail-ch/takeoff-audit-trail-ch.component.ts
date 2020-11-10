import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridType } from '../../../regional-grid-configurations/data-grid-type';
import { TakeoffAuditTrailBaseComponent } from '../takeoff-audit-trail-base/takeoff-audit-trail-base.component';

@Component({
  selector: 'mep-takeoff-audit-trail-ch',
  templateUrl: './takeoff-audit-trail-ch.component.html',
  styleUrls: ['./takeoff-audit-trail-ch.component.scss']
})
export class TakeoffAuditTrailChComponent extends TakeoffAuditTrailBaseComponent implements OnInit {
  constructor(
    public estimatesFacade: EstimatesFacade,
    public dataGridConfigFactory: DataGridConfigFactory,
    public translocoService: TranslocoService
  ) {
    super(estimatesFacade, dataGridConfigFactory, translocoService);
    this.gridConfig = dataGridConfigFactory.getGridConfig(DataGridType.CH, translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
  }
}
