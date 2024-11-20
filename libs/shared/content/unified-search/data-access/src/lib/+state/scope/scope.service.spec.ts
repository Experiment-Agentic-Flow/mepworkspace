import { TestBed } from '@angular/core/testing';
import { EffectSources } from '@ngrx/effects';
import { ReducerManager, StateObservable, STORE_FEATURES } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, ReplaySubject } from 'rxjs';
import { CONTENTSEARCH_FEATURE_KEY } from '../content-search.reducer';
import { SearchFilterEffects } from '../filters/search-filter.effects';
import { SearchEffects } from '../search/search.effects';
import { ScopeService } from './scope.service';

describe('ScopeService', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const storeFeatures = [{ key: CONTENTSEARCH_FEATURE_KEY, reducers: undefined }];
    const reducerManager = MockService(ReducerManager);
    const effectSources = MockService(EffectSources);
    const state$ = new ReplaySubject<any>(1);

    TestBed.configureTestingModule({
      providers: [
        ScopeService,
        { provide: STORE_FEATURES, useValue: storeFeatures },
        { provide: ReducerManager, useValue: reducerManager },
        { provide: EffectSources, useValue: effectSources },
        { provide: StateObservable, useFactory: () => state$ },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ScopeService);
    expect(subject).toBeTruthy();
  });

  it('should initalise the feature reducer map on construction', () => {
    const feature = TestBed.inject(STORE_FEATURES)[0];

    // Act
    TestBed.inject(ScopeService);

    // Assert
    expect(feature.reducers).toBeDefined();
  });

  it('should remove the scoped feature reducer when the service has been destroyed', () => {
    const feature = TestBed.inject(STORE_FEATURES)[0];

    const reducerManager = TestBed.inject(ReducerManager);
    reducerManager.addFeature = jest.fn().mockName('addFeature');
    const subject = TestBed.inject(ScopeService);

    subject.addFeatureScope();

    subject.ngOnDestroy();

    expect(feature.reducers[subject.scopeKey]).toBeUndefined();
  });

  describe('Add Feature Scope', () => {
    it('should add a scoped feature reducer for the scope key', () => {
      const feature = TestBed.inject(STORE_FEATURES)[0];

      const reducerManager = TestBed.inject(ReducerManager);
      reducerManager.addFeature = jest.fn().mockName('addFeature');
      const subject = TestBed.inject(ScopeService);

      subject.addFeatureScope();

      expect(feature.reducers[subject.scopeKey]).toBeDefined();
      expect(reducerManager.addFeature).toHaveBeenCalledWith(feature);
    });

    it('should register the scoped feature effects specified', () => {
      const effectSources = TestBed.inject(EffectSources);
      effectSources.addEffects = jest.fn().mockName('addEffects');
      const subject = TestBed.inject(ScopeService);
      const scopedSearchEffects = MockService(SearchEffects);
      const scopedFilterEffects = MockService(SearchFilterEffects);

      subject.addFeatureScope([scopedSearchEffects, scopedFilterEffects]);

      expect(jest.mocked(effectSources.addEffects).mock.calls[0]).toEqual([scopedSearchEffects]);
      expect(jest.mocked(effectSources.addEffects).mock.calls[1]).toEqual([scopedFilterEffects]);
    });
  });

  describe('registeredScope$', () => {
    it('should NOT emit the registered feature scope key when the state has NOT yet been initialised', () => {
      const subject = TestBed.inject(ScopeService);

      const scopeEmits = [];
      subject.registeredScope$.subscribe((scope) => scopeEmits.push(scope));

      subject.addFeatureScope();

      expect(scopeEmits).toEqual([]);
    });

    it('should NOT emit the registered feature scope key when the service has been destroyed', () => {
      const state = TestBed.inject(StateObservable) as BehaviorSubject<any>;
      const subject = TestBed.inject(ScopeService);

      const scopeEmits = [];
      const scopeSubscription = subject.registeredScope$.subscribe((scope) => scopeEmits.push(scope));

      subject.addFeatureScope();
      state.next({
        [CONTENTSEARCH_FEATURE_KEY]: {
          [subject.scopeKey]: {},
        },
      });

      subject.ngOnDestroy();

      expect(scopeSubscription.closed).toBeTruthy();
    });

    it('should emit the registered feature scope key when the state has been initialised', () => {
      const state = TestBed.inject(StateObservable) as BehaviorSubject<any>;

      const subject = TestBed.inject(ScopeService);

      const scopeEmits = [];
      subject.registeredScope$.subscribe((scope) => scopeEmits.push(scope));

      subject.addFeatureScope();
      state.next({
        [CONTENTSEARCH_FEATURE_KEY]: {
          [subject.scopeKey]: {},
        },
      });

      expect(scopeEmits).toEqual([subject.scopeKey]);
    });
  });
});
