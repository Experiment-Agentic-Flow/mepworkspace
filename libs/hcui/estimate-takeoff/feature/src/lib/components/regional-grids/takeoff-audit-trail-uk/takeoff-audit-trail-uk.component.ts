import { TakeoffAuditTrailBaseComponent } from './../takeoff-audit-trail-base/takeoff-audit-trail-base.component';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridType } from '../../../regional-grid-configurations/data-grid-type';
import { GridConfig } from '../../../models/grid-config';

@Component({
  selector: 'mep-takeoff-audit-trail-uk',
  templateUrl: './takeoff-audit-trail-uk.component.html',
  styleUrls: ['./takeoff-audit-trail-uk.component.scss']
})
export class TakeoffAuditTrailUkComponent extends TakeoffAuditTrailBaseComponent implements OnInit {
  gridConfig: GridConfig;

  constructor(
    protected estimatesFacade: EstimatesFacade,
    private dataGridConfigFactory: DataGridConfigFactory,
    private translocoService: TranslocoService
  ) {
    super(estimatesFacade);
    this.gridConfig = this.dataGridConfigFactory.getGridConfig(DataGridType.UK, this.translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
  }
}
