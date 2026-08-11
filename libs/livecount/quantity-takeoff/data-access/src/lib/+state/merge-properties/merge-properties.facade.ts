import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import * as MergePropertiesActions from './merge-properties.actions';
import * as MergePropertiesSelectors from './merge-properties.selectors';
import { MergedPropertySourceDetail, MergePropertiesDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable()
export class MergePropertiesFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  readonly mergedProperties = this.store.selectSignal(MergePropertiesSelectors.getMergedProperties);

  readonly loadMergedPropertiesSuccess$ = this.actions$.pipe(
    ofType(MergePropertiesActions.loadMergedPropertiesSuccess)
  );
  readonly loadMergedPropertiesFailure$ = this.actions$.pipe(
    ofType(MergePropertiesActions.loadMergedPropertiesFailure)
  );
  readonly saveMergedPropertySuccess$ = this.actions$.pipe(ofType(MergePropertiesActions.saveMergedPropertySuccess));
  readonly saveMergedPropertyFailure$ = this.actions$.pipe(ofType(MergePropertiesActions.saveMergedPropertyFailure));
  readonly checkMergePropertyConflictsSuccess$ = this.actions$.pipe(
    ofType(MergePropertiesActions.checkMergePropertyConflictsSuccess)
  );
  readonly checkMergePropertyConflictsFailure$ = this.actions$.pipe(
    ofType(MergePropertiesActions.checkMergePropertyConflictsFailure)
  );

  loadMergedProperties(jobId: string) {
    this.store.dispatch(MergePropertiesActions.loadMergedProperties({ jobId }));
  }

  saveMergedProperty(mergedProperty: MergePropertiesDetail) {
    this.store.dispatch(MergePropertiesActions.saveMergedProperty({ mergedProperty }));
  }

  checkMergePropertyConflicts(sources: MergedPropertySourceDetail[]) {
    this.store.dispatch(MergePropertiesActions.checkMergePropertyConflicts({ sources }));
  }
}
