import { Component, OnDestroy } from '@angular/core';
import { SummaryGridUkConfig } from './config/summary-grid-uk.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-summary-grid-uk',
  templateUrl: './summary-grid-uk.component.html',
  styleUrls: ['./summary-grid-uk.component.scss']
})
export class SummaryGridUkComponent extends SummaryGridBaseComponent implements OnDestroy {
  constructor(
    gridConfig: SummaryGridUkConfig,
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
