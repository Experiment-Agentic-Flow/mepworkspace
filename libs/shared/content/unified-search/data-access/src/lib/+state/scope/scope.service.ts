import { Inject, Injectable, OnDestroy } from '@angular/core';
import { ReducerManager, STORE_FEATURES, StateObservable } from '@ngrx/store';
import { contentSearchReducers, CONTENTSEARCH_FEATURE_KEY } from '../content-search.reducer';
import { Observable, ReplaySubject, Subject } from 'rxjs';
import { EffectSources } from '@ngrx/effects';
import { ScopedEffects } from './scoped.effects';
import { Guid } from 'guid-typescript';
import { scopeReducer } from './scope.reducer';
import { audit, filter, take, takeUntil, tap } from 'rxjs/operators';

interface StoreFeature<T = any, V = any> {
  key: string;
  reducers: Record<string, any>;
  reducerFactory: any;
  metaReducers?: any[];
  initialState?: any;
}

@Injectable()
export class ScopeService implements OnDestroy {
  registeredScope$: Observable<string>;
  readonly scopeKey = Guid.create().toString();
  private readonly contentSearchFeature: StoreFeature;
  private readonly registeredScopeSubject = new ReplaySubject<string>(1);
  private readonly unsubscribe = new Subject<void>();

  constructor(
    @Inject(STORE_FEATURES) features: StoreFeature[],
    private reducerManager: ReducerManager,
    private effectSources: EffectSources,
    state$: StateObservable
  ) {
    this.contentSearchFeature = features.find((feature) => feature.key === CONTENTSEARCH_FEATURE_KEY);
    this.contentSearchFeature.reducers = this.contentSearchFeature.reducers || {};

    const scopeReady$ = state$.pipe(
      filter((state) => !!state[CONTENTSEARCH_FEATURE_KEY][this.scopeKey]),
      take(1)
    );

    this.registeredScope$ = this.registeredScopeSubject.asObservable().pipe(
      takeUntil(this.unsubscribe),
      audit(() => scopeReady$)
    );
  }

  addFeatureScope(effects: ScopedEffects[] = []) {
    this.contentSearchFeature.reducers[this.scopeKey] = scopeReducer(this.scopeKey, contentSearchReducers);
    this.reducerManager.addFeature(this.contentSearchFeature);
    effects.forEach((effect) => this.effectSources.addEffects(effect));
    this.registeredScopeSubject.next(this.scopeKey);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    delete this.contentSearchFeature.reducers[this.scopeKey];
  }
}
