import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { ScalesService } from '@hcworkspace/shared/drawings/data-access';

import { Observable, of, throwError } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { cold, hot } from '@nrwl/angular/testing';

import { SharedSettingsEffects } from './shared-settings.effects';
import * as SharedSettingsActions from './shared-settings.actions';
import { UserSettingsService } from '@hcworkspace/application-settings';

describe('SharedSettingsDataAccessEffects', () => {
  let actions$: Observable<any>;
  let effects: SharedSettingsEffects;
  const scaleServiceStub = {
    getScalesForTenant() { },
  };
  const userSettingsServiceStub = {
    getUserAppData(): any { },
    saveUserAppData: function () { }
  };
  const toastServiceStub: ToastService = <any>{
    error(): any { },
    success(): any { }
  };
  const transLocoServiceStub: TranslocoService = <any>{
    translate(): any { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        SharedSettingsEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ScalesService, useFactory: () => scaleServiceStub },
        { provide: UserSettingsService, useFactory: () => userSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => transLocoServiceStub },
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
      const mockMetricScales = [{ id: 'test1', name: 'metricScale1', screenLength: '1', drawingLength: '1' }];
      const mockImperialScales = [{ id: 'test2', name: 'imperialScale1', screenLength: '1', drawingLength: '1' }];

      const expectedResult = [
        { id: 'test1', name: 'metricScale1', screenLength: '1', drawingLength: '1', category: 'Metric' },
        { id: 'test2', name: 'imperialScale1', screenLength: '1', drawingLength: '1', category: 'Imperial' }
      ];

      actions$ = hot('a', { a: SharedSettingsActions.loadAllScales() });

      const serviceSpy = spyOn(scaleService, 'getScalesForTenant').and.returnValues(<any>of(mockMetricScales), <any>of(mockImperialScales));

      effects = TestBed.inject(SharedSettingsEffects);

      expect(effects.loadSharedSettingsDataAccess$).toBeObservable(hot('a', {
        a: SharedSettingsActions.loadAllScalesSuccess({
          scales: expectedResult
        })
      }));

      expect(serviceSpy).toHaveBeenCalledTimes(2);
    });

    it('should dispatch loadAllScalesFailed() action when service result is invalid', () => {
      const scaleService = TestBed.inject(ScalesService);

      actions$ = hot('a', { a: SharedSettingsActions.loadAllScales() });
      const serviceSpy = spyOn(scaleService, 'getScalesForTenant').and.returnValues(<any>throwError(''), <any>throwError(''));
      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.loadSharedSettingsDataAccess$).toBeObservable(hot('a', { a: SharedSettingsActions.loadAllScalesFailed() }));
      expect(serviceSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('loadUserAppSettings$', () => {
    it('should return a UserAppSettingsLoaded action with the payload result from the service', () => {
      actions$ = of(SharedSettingsActions.LoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData = <any>{
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
        }
      };
      const serviceSpy = spyOn(userSettingsService, 'getUserAppData').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe(d => {
        console.log(d); (resultData = d)
      });

      expect(resultData).toEqual(SharedSettingsActions.UserSettingsLoaded({ payload: toReturnData.value }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a UserAppSettingsLoadError when an error happens', () => {
      actions$ = hot('a', { a: SharedSettingsActions.LoadUserSettings() });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      spyOn(userSettingsService, 'getUserAppData').and.returnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.loadUserSettings$).toBeObservable(hot('a', { a: SharedSettingsActions.UserSettingsLoadError({ payload: error }) }));
    });
  });

  describe('saveUserAppSettings$', () => {
    const userAppData = <any>{
      canvasSettings: {
        verticalLength: '',
        adderValue: 0,
        showOnCanvas: true,
        polarSettings: {
          polarCountEnabled: true,
          angleInterval: 45
        }
      }

    };

    it('should return a SaveUserAppSettings action with a SaveUserAppSettings payload', () => {
      const userSettingsService = TestBed.inject(UserSettingsService);

      actions$ = hot('a', { a: SharedSettingsActions.SaveUserSettings({ payload: userAppData }) });

      const serviceSpy = spyOn(userSettingsService, 'saveUserAppData').and.returnValues(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);

      expect(effects.saveUserSettings$).toBeObservable(hot('a', {
        a: SharedSettingsActions.UserSettingsSaved({
          payload: userAppData.value
        })
      }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', { a: SharedSettingsActions.SaveUserSettings({ payload: userAppData }) });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserAppData').and.returnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);

      expect(subject.saveUserSettings$).toBeObservable(hot('a', { a: SharedSettingsActions.UserSettingsSaveError({ payload: error }) }));
    });
  });
});
