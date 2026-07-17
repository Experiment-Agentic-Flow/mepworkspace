import { Injectable } from '@angular/core';
import { createSelector, DefaultProjectorFn, MemoizedSelector } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { Action } from '@ngrx/store';
import { switchMap, takeUntil } from 'rxjs/operators';
import { ScopeService } from './scope.service';
import { getScopedFeatureState } from './scope.selectors';
import { createActionWithScope } from './scope.actions';
import { Observable, Subject } from 'rxjs';
import { getFeatureState } from '../content-search.reducer';

@Injectable()
export class ScopedStore {
  private readonly unsubscribe = new Subject<void>();

  constructor(
    private store: Store<any>,
    private scopeService: ScopeService
  ) {}

  select<U>(selector: MemoizedSelector<object, U, DefaultProjectorFn<U>>): Observable<U> {
    return this.scopeService.registeredScope$.pipe(
      switchMap((scopeKey) => {
        const featureScopeSelector = getScopedFeatureState(scopeKey, getFeatureState);
        const scopedFeatureSelector = createSelector(featureScopeSelector, (state) => selector(state));

        const scopedState = this.store.select(scopedFeatureSelector);

        return scopedState;
      }),
      takeUntil(this.unsubscribe)
    );
  }

  dispatch<V extends Action>(action: V) {
    const scopeAction = createActionWithScope(this.scopeService.scopeKey, action);
    this.store.dispatch(scopeAction);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
