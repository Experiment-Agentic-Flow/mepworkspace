import { Injectable, OnDestroy } from '@angular/core';
import { Actions, createEffect, OnIdentifyEffects, OnRunEffects } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { filter, map, takeUntil, withLatestFrom } from 'rxjs/operators';
import { createActionWithScope, isScopeAction } from './scope.actions';
import { ScopeService } from './scope.service';

@Injectable()
export abstract class ScopedEffects implements OnIdentifyEffects, OnRunEffects, OnDestroy {
  protected readonly scopeActions$: Actions<Action>;
  protected readonly unsubscribe = new Subject<void>();

  constructor(
    actions$: Actions<Action>,
    private scopeService: ScopeService
  ) {
    this.scopeActions$ = actions$.pipe(
      withLatestFrom(this.scopeService.registeredScope$),
      filter(([action, scopeKey]) => isScopeAction(action) && action.scopeKey === scopeKey),
      map(([action]) => action)
    );
  }

  createScopedEffect(source: () => Observable<Action>) {
    return createEffect(() =>
      source().pipe(
        withLatestFrom(this.scopeService.registeredScope$),
        map(([action, scopeKey]) => createActionWithScope(scopeKey, action))
      )
    );
  }

  ngrxOnIdentifyEffects(): string {
    return this.scopeService.scopeKey;
  }

  ngrxOnRunEffects(resolvedEffects$) {
    return resolvedEffects$.pipe(takeUntil(this.unsubscribe));
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
