import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Store } from '@ngrx/store';
import { ReadExportEstimateTemplate } from './estimate-export.actions';
import { EstimateExportPartialState } from './estimate-export.reducer';
import { Injectable } from '@angular/core';

@Injectable()
export class EstimateExportFacade {
  constructor(private store: Store<EstimateExportPartialState>) {}

  exportEstimate(selectedEstimate: Estimate) {
    this.store.dispatch(ReadExportEstimateTemplate({ selectedEstimate }));
  }
}
