import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

import { Observable, of, throwError } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { cold, hot } from '@nrwl/angular/testing';

import { SharedSettingsEffects } from './user-settings.effects';
import * as SharedUserSettingsActions from './user-settings.actions';
import { UserSettingsService } from '../services/user-settings.service';

describe('SharedUserSettingsDataAccessEffects', () => {
  let actions$: Observable<any>;
  let effects: SharedSettingsEffects;
  const userSettingsServiceStub = {
    getUserAppAndCustomerData() { },
    saveUserAppAndCustomerData() { },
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

  describe('loadUserSettings$', () => {
    it('should return a LoadUserSettingsSuccess action with the payload result from the service', () => {
      actions$ = of(SharedUserSettingsActions.LoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData = <any>{
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
        }
      };
      const serviceSpy = spyOn(userSettingsService, 'getUserAppAndCustomerData').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe(d => {
        (resultData = d)
      });

      expect(resultData).toEqual(SharedUserSettingsActions.LoadUserSettingsSuccess({ payload: toReturnData.value }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a LoadUserSettingsSuccess action when RequestLoadUserSettings triggered', () => {
      actions$ = of(new SharedUserSettingsActions.RequestLoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData = <any>{
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
        }
      };
      const serviceSpy = spyOn(userSettingsService, 'getUserAppAndCustomerData').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe(d => {
        (resultData = d)
      });

      expect(resultData).toEqual(SharedUserSettingsActions.LoadUserSettingsSuccess({ payload: toReturnData.value }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a LoadUserSettingsFailure when an error happens', () => {
      actions$ = hot('a', { a: SharedUserSettingsActions.LoadUserSettings() });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      spyOn(userSettingsService, 'getUserAppAndCustomerData').and.returnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.loadUserSettings$).toBeObservable(hot('a', {
        a: SharedUserSettingsActions.LoadUserSettingsFailure({
          payload: error
        })
      }));
    });
  });

  describe('saveUserSettings$', () => {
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

    it('should return a SaveUserSettings action with a SaveSettings payload', () => {
      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = hot('a', { a: SharedUserSettingsActions.SaveUserSettings({ payload: userAppData }) });
      const serviceSpy = spyOn(userSettingsService, 'saveUserAppAndCustomerData').and.returnValues(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.saveUserSettings$).toBeObservable(hot('a', {
        a: SharedUserSettingsActions.SaveUserSettingsSuccess({
          payload: userAppData.value
        })
      }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', { a: SharedUserSettingsActions.SaveUserSettings({ payload: userAppData }) });
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserAppAndCustomerData').and.returnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.saveUserSettings$).toBeObservable(hot('a', {
        a: SharedUserSettingsActions.SaveUserSettingsFailure({
          payload: error
        })
      }));
    });
  });
});
