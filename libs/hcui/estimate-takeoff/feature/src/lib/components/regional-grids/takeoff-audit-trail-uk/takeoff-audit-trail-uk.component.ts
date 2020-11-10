import { TakeoffAuditTrailBaseComponent } from './../takeoff-audit-trail-base/takeoff-audit-trail-base.component';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { DataGridType } from '../../../regional-grid-configurations/data-grid-type';

@Component({
  selector: 'mep-takeoff-audit-trail-uk',
  templateUrl: './takeoff-audit-trail-uk.component.html',
  styleUrls: ['./takeoff-audit-trail-uk.component.scss']
})
export class TakeoffAuditTrailUkComponent extends TakeoffAuditTrailBaseComponent implements OnInit  {
  constructor(
    public estimatesFacade: EstimatesFacade,
    public dataGridConfigFactory: DataGridConfigFactory,
    public translocoService: TranslocoService
  ) {
    super(estimatesFacade, dataGridConfigFactory, translocoService);
    this.gridConfig = dataGridConfigFactory.getGridConfig(DataGridType.UK, translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
  }

}
