import { Injectable } from '@angular/core';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { Store } from '@ngrx/store';
import { LivecountJobsPartialState } from './jobs.reducer';
import * as JobsSelectors from './jobs.selectors';

@Injectable()
export class LivecountJobsFacade { 

  copyJobResult$ = this.store.select(JobsSelectors.getCopyJobResults);

  constructor(protected store: Store<LivecountJobsPartialState>) {}

 
}

