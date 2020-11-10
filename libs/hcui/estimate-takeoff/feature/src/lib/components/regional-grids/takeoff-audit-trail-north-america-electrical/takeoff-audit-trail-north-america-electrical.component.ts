import { DataGridConfigFactory } from '../../../regional-grid-configurations/data-grid-config-factory';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DataGridType } from '../../../regional-grid-configurations/data-grid-type';
import { TakeoffAuditTrailBaseComponent } from '../takeoff-audit-trail-base/takeoff-audit-trail-base.component';

@Component({
  selector: 'mep-takeoff-audit-trail-north-america-electrical',
  templateUrl: './takeoff-audit-trail-north-america-electrical.component.html',
  styleUrls: ['./takeoff-audit-trail-north-america-electrical.component.scss']
})
export class TakeoffAuditTrailNorthAmericaElectricalComponent extends TakeoffAuditTrailBaseComponent implements OnInit {
  constructor(
    public estimatesFacade: EstimatesFacade,
    public dataGridConfigFactory: DataGridConfigFactory,
    public translocoService: TranslocoService
  ) {
    super(estimatesFacade, dataGridConfigFactory, translocoService);
    this.gridConfig = dataGridConfigFactory.getGridConfig(DataGridType.NAElectrical, translocoService);
  }

  ngOnInit() {
    super.ngOnInit();
  }
}
