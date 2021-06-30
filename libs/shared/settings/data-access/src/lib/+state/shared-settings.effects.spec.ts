import { TestBed, async } from '@angular/core/testing';

import {ScalesService} from '@hcworkspace/shared/drawings/data-access';

import {Observable, of, throwError} from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { SharedSettingsEffects } from './shared-settings.effects';
import * as SharedSettingsActions from './shared-settings.actions';

describe('SharedSettingsDataAccessEffects', () => {
  let actions$: Observable<any>;
  let effects: SharedSettingsEffects;
  const scaleServiceStub = {
    getScalesForTenant(){}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        SharedSettingsEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore(),
        {provide: ScalesService, useFactory: () => scaleServiceStub}
      ],
    });

    effects = TestBed.get(SharedSettingsEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(SharedSettingsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadSharedSettingsDataAccess$', () => {
    it('should call getScalesForTenant() method and dispatch loadAllScalesSuccess() action when service result is valid', () => {

      const scaleService = TestBed.inject(ScalesService);
      const mockMetricScales = [{id: 'test1', name:'metricScale1',screenLength: '1', drawingLength: '1'}];
      const mockImperialScales = [{id: 'test2', name:'imperialScale1',screenLength: '1', drawingLength: '1'}];

      const expectedResult = [
        {id: 'test1', name:'metricScale1',screenLength: '1', drawingLength: '1', category: 'Metric'},
        {id: 'test2', name:'imperialScale1',screenLength: '1', drawingLength: '1', category: 'Imperial'}
      ];

      actions$ = hot('a', { a: SharedSettingsActions.loadAllScales() });

      const serviceSpy = spyOn(scaleService, 'getScalesForTenant').and.returnValues(<any>of(mockMetricScales), <any>of(mockImperialScales));

      effects = TestBed.inject(SharedSettingsEffects);

      expect(effects.loadSharedSettingsDataAccess$).toBeObservable(hot('a', { a: SharedSettingsActions.loadAllScalesSuccess({
          scales: expectedResult
        })}));

      expect(serviceSpy).toHaveBeenCalledTimes(2);
    });

    it('should dispatch loadAllScalesFailed() action when service result is invalid', () => {
      const scaleService = TestBed.inject(ScalesService);

      actions$ = hot('a', { a: SharedSettingsActions.loadAllScales() });
      const serviceSpy = spyOn(scaleService, 'getScalesForTenant').and.returnValues(<any>throwError(''), <any>throwError(''));
      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.loadSharedSettingsDataAccess$).toBeObservable(hot('a', { a: SharedSettingsActions.loadAllScalesFailed()}));
      expect(serviceSpy).toHaveBeenCalledTimes(2);
    });
  });
});
