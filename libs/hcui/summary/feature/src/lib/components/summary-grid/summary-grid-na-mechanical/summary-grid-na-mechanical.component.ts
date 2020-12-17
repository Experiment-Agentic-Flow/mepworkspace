import { Component, OnDestroy } from '@angular/core';
import { SummaryGridNaMechanicalConfig } from './config/summary-grid-na-mechanical.config';
import { SummaryGridBaseComponent } from '../common/summary-grid-base.component';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-summary-grid-na-mechanical',
  templateUrl: './summary-grid-na-mechanical.component.html',
  styleUrls: ['./summary-grid-na-mechanical.component.scss']
})
export class SummaryGridNaMechanicalComponent extends SummaryGridBaseComponent implements OnDestroy {
  constructor(
    gridConfig: SummaryGridNaMechanicalConfig,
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
