import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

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
  const userSettingsServiceStub = {
    getUserAppData(): any { },
    saveUserAppData: function () { },
    saveSelectedSymbolPoints() {},
    getSelectedSymbolPoints() {}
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

  describe('loadUserAppSettings$', () => {
    it('should return a UserAppSettingsLoaded action with the payload result from the service', () => {
      actions$ = of(SharedSettingsActions.LoadUserAppSettings());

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
      subject.loadUserAppSettings$.subscribe(d => {
        console.log(d); (resultData = d)
      });

      expect(resultData).toEqual(SharedSettingsActions.UserAppSettingsLoaded({ payload: toReturnData.value }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a UserAppSettingsLoadError when an error happens', () => {
      actions$ = hot('a', { a: SharedSettingsActions.LoadUserAppSettings() });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      spyOn(userSettingsService, 'getUserAppData').and.returnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.loadUserAppSettings$).toBeObservable(hot('a', { a: SharedSettingsActions.UserAppSettingsLoadError({ payload: error }) }));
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

      actions$ = hot('a', { a: SharedSettingsActions.SaveUserAppSettings({ payload: userAppData }) });

      const serviceSpy = spyOn(userSettingsService, 'saveUserAppData').and.returnValues(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);

      expect(effects.saveUserSettings$).toBeObservable(hot('a', {
        a: SharedSettingsActions.UserAppSettingsSaved({
          payload: userAppData.value
        })
      }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', { a: SharedSettingsActions.SaveUserAppSettings({ payload: userAppData }) });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserAppData').and.returnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);

      expect(subject.saveUserSettings$).toBeObservable(hot('a', { a: SharedSettingsActions.UserAppSettingsSaveError({ payload: error }) }));
    });
  });

  describe('loadSelectedSymbolPoints$', () => {
    it('should call getSelectedSymbolPoints() method and dispatch LoadSelectedSymbolPointIdsSuccess() action when service return is valid', ()=> {
      const settingsService = TestBed.inject(UserSettingsService);
      const selectedSymbolPoints = {data: {chosenSymbolPointIds: ['1', '2']}};
      actions$ = hot('a', { a: SharedSettingsActions.LoadSelectedSymbolPointIds() });
      const serviceSpy = spyOn(settingsService, 'getSelectedSymbolPoints').and.returnValue(<any>of(selectedSymbolPoints));
      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.loadSelectedSymbolPoints$).toBeObservable(hot('a', {a: SharedSettingsActions.LoadSelectedSymbolPointIdsSuccess({
        payload: selectedSymbolPoints.data.chosenSymbolPointIds
      })}));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadSelectedSymbolPointIdsFailure action when service return result invalid', ()=> {
      const settingsService = TestBed.inject(UserSettingsService);
      actions$ = hot('a', { a: SharedSettingsActions.LoadSelectedSymbolPointIds() });
      const serviceSpy = spyOn(settingsService, 'getSelectedSymbolPoints').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.loadSelectedSymbolPoints$).toBeObservable(hot('a', {a: SharedSettingsActions.LoadSelectedSymbolPointIdsFailure()}))
      // expect(serviceSpy).toHaveBeenCalledTimes(1);
    })
  });

  describe('saveSymbolPoints$', () => {
    it('should call the saveSelectedSymbolPoints() and dispatch LoadUpdatedSymbolPointIdsSuccess() action after save success', () => {
      const settingsService = TestBed.inject(UserSettingsService);
      const selectedSymbolPoints = {payload: ['1', '2']};
      const updatedSymbolPoints =  {data: {chosenSymbolPointIds: ['1', '2']}};
      actions$ = hot('a', {a: SharedSettingsActions.LoadUpdatedSymbolPointIds(selectedSymbolPoints)});
      const serviceSpy = spyOn(settingsService, 'saveSelectedSymbolPoints').and.returnValue(<any>of(updatedSymbolPoints));
      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.saveSymbolPoints$).toBeObservable(hot('a', {a : SharedSettingsActions.LoadUpdatedSymbolPointIdsSuccess({
        payload: updatedSymbolPoints.data.chosenSymbolPointIds
      })}));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch LoadUpdatedSymbolPointIdsFailure when update returns a failure or invalid', () => {
      const settingsService = TestBed.inject(UserSettingsService);
      const selectedSymbolPoints = {payload: ['1', '2']};
      actions$ = hot('a', {a: SharedSettingsActions.LoadUpdatedSymbolPointIds(selectedSymbolPoints)});
      const serviceSpy = spyOn(settingsService, 'saveSelectedSymbolPoints').and.returnValue(<any>throwError(''));
      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.saveSymbolPoints$).toBeObservable(hot('a', {a: SharedSettingsActions.LoadUpdatedSymbolPointIdsFailure()}));
    });
  })
});
