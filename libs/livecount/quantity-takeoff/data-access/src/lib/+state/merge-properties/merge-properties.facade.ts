import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import * as MergePropertiesActions from './merge-properties.actions';
import * as MergePropertiesSelectors from './merge-properties.selectors';
import { MergePropertiesDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable()
export class MergePropertiesFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  readonly mergeProperties = this.store.selectSignal(MergePropertiesSelectors.getMergeProperties);

  readonly loadMergePropertiesSuccess$ = this.actions$.pipe(ofType(MergePropertiesActions.loadMergePropertiesSuccess));
  readonly loadMergePropertiesFailure$ = this.actions$.pipe(ofType(MergePropertiesActions.loadMergePropertiesFailure));
  readonly saveMergePropertySuccess$ = this.actions$.pipe(ofType(MergePropertiesActions.saveMergePropertySuccess));
  readonly saveMergePropertyFailure$ = this.actions$.pipe(ofType(MergePropertiesActions.saveMergePropertyFailure));

  loadMergeProperties(jobId: string) {
    this.store.dispatch(MergePropertiesActions.loadMergeProperties({ jobId }));
  }

  saveMergeProperty(mergeProperty: MergePropertiesDetail) {
    this.store.dispatch(MergePropertiesActions.saveMergeProperty({ mergeProperty }));
  }
}
