import { Component, OnDestroy } from '@angular/core';
import { SummaryGridNaElectricalConfig } from './config/summary-grid-na-electrical.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-summary-grid-na-electrical',
  templateUrl: './summary-grid-na-electrical.component.html',
  styleUrls: ['./summary-grid-na-electrical.component.scss']
})
export class SummaryGridNaElectricalComponent extends SummaryGridBaseComponent implements OnDestroy {
  constructor(
    gridConfig: SummaryGridNaElectricalConfig,
    summaryFacade: SummaryFacade,
    translocoService: TranslocoService,
    router: Router
  ) {
    super(gridConfig.options, summaryFacade, translocoService, router);
  }

  ngOnDestroy() {
    super.ngOnDestroy();
  }
}
