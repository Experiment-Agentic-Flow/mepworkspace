import { Component, OnDestroy } from '@angular/core';
import { SummaryGridSwissConfig } from './config/summary-grid-swiss.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-summary-grid-swiss',
  templateUrl: './summary-grid-swiss.component.html',
  styleUrls: ['./summary-grid-swiss.component.scss']
})
export class SummaryGridSwissComponent extends SummaryGridBaseComponent implements OnDestroy {
  constructor(
    gridConfig: SummaryGridSwissConfig,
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
