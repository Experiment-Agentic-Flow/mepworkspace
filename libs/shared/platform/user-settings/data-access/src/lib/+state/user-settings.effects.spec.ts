import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';

import { Observable, of, throwError } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { cold, hot } from 'jasmine-marbles';

import { SharedSettingsEffects } from './user-settings.effects';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsService } from '../services/user-settings.service';
import { UserSettingsConfig } from '../config/user-settings.config';

describe('SharedUserSettingsDataAccessEffects', () => {
  let actions$: Observable<any>;
  let effects: SharedSettingsEffects;
  const userSettingsServiceStub = {
    getUserAppAndCustomerData() {},
    saveUserAppAndCustomerData() {},
    updateUserAppAndCustomerData() {},
  };
  const toastServiceStub: ToastService = <any>{
    error(): any {},
    success(): any {},
  };
  const transLocoServiceStub: TranslocoService = <any>{
    translate(): any {},
  };

  const config: UserSettingsConfig = <any>{
    hideSucessToast: false,
    hideFailureToast: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SharedSettingsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: UserSettingsService, useFactory: () => userSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => transLocoServiceStub },
        { provide: UserSettingsConfig, useFactory: () => config },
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
      actions$ = of(UserSettingsActions.LoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData = <any>{
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
        },
      };

      const serviceSpy = jest.spyOn(userSettingsService, 'getUserAppAndCustomerData').mockReturnValue(of(toReturnData));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe((d) => {
        resultData = d;
      });

      expect(resultData).toEqual(
        UserSettingsActions.LoadUserSettingsSuccess({
          payload: toReturnData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a LoadUserSettingsSuccess action when RequestLoadUserSettings triggered', () => {
      actions$ = of(new UserSettingsActions.RequestLoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData = <any>{
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
        },
      };

      const serviceSpy = jest.spyOn(userSettingsService, 'getUserAppAndCustomerData').mockReturnValue(of(toReturnData));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe((d) => {
        resultData = d;
      });

      expect(resultData).toEqual(
        UserSettingsActions.LoadUserSettingsSuccess({
          payload: toReturnData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a LoadUserSettingsSuccess with null action when RequestLoadUserSettings triggered ', () => {
      actions$ = of(new UserSettingsActions.RequestLoadUserSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);

      const serviceSpy = jest.spyOn(userSettingsService, 'getUserAppAndCustomerData').mockReturnValue(of(null));

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      let resultData: any = null;
      subject.loadUserSettings$.subscribe((d) => {
        resultData = d;
      });

      expect(resultData).toEqual(
        UserSettingsActions.LoadUserSettingsSuccess({
          payload: undefined,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a LoadUserSettingsFailure when an error happens', () => {
      actions$ = hot('a', { a: UserSettingsActions.LoadUserSettings() });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      jest.spyOn(userSettingsService, 'getUserAppAndCustomerData').mockReturnValue(cold('#', {}, error));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.loadUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.LoadUserSettingsFailure({ error }),
        })
      );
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
          angleInterval: 45,
        },
      },
    };

    it('should return a SaveUserSettings action with a SaveSettings payload', () => {
      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = hot('a', { a: UserSettingsActions.SaveUserSettings({ payload: userAppData }) });
      const serviceSpy = jest
        .spyOn(userSettingsService, 'saveUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.saveUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.SaveUserSettingsSuccess({
            payload: userAppData.value,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', { a: UserSettingsActions.SaveUserSettings({ payload: userAppData }) });
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      jest.spyOn(userSettingsService, 'saveUserAppAndCustomerData').mockReturnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.saveUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.SaveUserSettingsFailure({
            payload: error,
          }),
        })
      );
    });

    [true, false].forEach((value) => {
      it(
        'should emit a error toast based on the config, when an error happens on saveUserAppAndCustomerData. config : ' +
          value,
        () => {
          actions$ = hot('a', { a: UserSettingsActions.SaveUserSettings({ payload: userAppData }) });
          const userSettingsConfig = TestBed.inject(UserSettingsConfig);
          userSettingsConfig.hideFailureToast = value;

          const toastService = TestBed.inject(ToastService);
          jest.spyOn(toastService, 'error');

          const userSettingsService = TestBed.inject(UserSettingsService);
          const error = 'error happened!';
          jest
            .spyOn(userSettingsService, 'saveUserAppAndCustomerData')
            .mockReturnValue(cold('#', {}, { payload: error }));

          const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
          expect(subject.saveUserSettings$).toBeObservable(
            hot('a', {
              a: UserSettingsActions.SaveUserSettingsFailure({ payload: error }),
            })
          );

          if (!value) {
            expect(toastService.error).toHaveBeenCalled();
          } else {
            expect(toastService.error).not.toHaveBeenCalled();
          }

          expect(userSettingsConfig.hideFailureToast).toBe(value);
        }
      );

      it(
        'should emit a success toast based on the config, when an saveUserAppAndCustomerData successfull. config : ' +
          value,
        () => {
          const userSettingsConfig = TestBed.inject(UserSettingsConfig);
          userSettingsConfig.hideSucessToast = value;

          const toastService = TestBed.inject(ToastService);
          jest.spyOn(toastService, 'success');

          const userSettingsService = TestBed.inject(UserSettingsService);
          actions$ = hot('a', { a: UserSettingsActions.SaveUserSettings({ payload: userAppData }) });
          const serviceSpy = jest
            .spyOn(userSettingsService, 'saveUserAppAndCustomerData')
            .mockReturnValue(<any>of(userAppData));

          effects = TestBed.inject(SharedSettingsEffects);
          expect(effects.saveUserSettings$).toBeObservable(
            hot('a', {
              a: UserSettingsActions.SaveUserSettingsSuccess({
                payload: userAppData.value,
              }),
            })
          );

          expect(serviceSpy).toHaveBeenCalledTimes(1);

          expect(serviceSpy).toHaveBeenCalledTimes(1);

          if (!value) {
            expect(toastService.success).toHaveBeenCalled();
          } else {
            expect(toastService.success).not.toHaveBeenCalled();
          }

          expect(userSettingsConfig.hideSucessToast).toBe(value);
        }
      );
    });
  });

  describe('updateUserSettings$', () => {
    const userAppData = <any>{
      canvasSettings: {
        verticalLength: '',
        adderValue: 0,
        showOnCanvas: true,
        polarSettings: {
          polarCountEnabled: true,
          angleInterval: 45,
        },
      },
    };

    it('should return a updateUserSettings action with a SaveSettings payload', () => {
      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = hot('a', {
        a: UserSettingsActions.UpdateUserSettings({ propertyPath: 'mock-property', payload: userAppData }),
      });
      const serviceSpy = jest
        .spyOn(userSettingsService, 'updateUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      expect(effects.updateUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.UpdateUserSettingsSuccess({
            payload: userAppData.value,
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', {
        a: UserSettingsActions.UpdateUserSettings({ propertyPath: 'mock-property', payload: userAppData }),
      });
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      jest
        .spyOn(userSettingsService, 'updateUserAppAndCustomerData')
        .mockReturnValue(cold('#', {}, { payload: error }));
      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      expect(subject.updateUserSettings$).toBeObservable(
        hot('a', {
          a: UserSettingsActions.UpdateUserSettingsFailure({
            payload: error,
          }),
        })
      );
    });

    [true, false].forEach((value) => {
      it(
        'should emit a error toast based on the config, when an error happens on updateUserAppAndCustomerData. config : ' +
          value,
        () => {
          actions$ = hot('a', {
            a: UserSettingsActions.UpdateUserSettings({ propertyPath: 'mock-property', payload: userAppData }),
          });
          const userSettingsConfig = TestBed.inject(UserSettingsConfig);
          userSettingsConfig.hideFailureToast = value;

          const toastService = TestBed.inject(ToastService);
          jest.spyOn(toastService, 'error');

          const userSettingsService = TestBed.inject(UserSettingsService);
          const error = 'error!';
          jest
            .spyOn(userSettingsService, 'updateUserAppAndCustomerData')
            .mockReturnValue(cold('#', {}, { payload: error }));
          const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
          expect(subject.updateUserSettings$).toBeObservable(
            hot('a', {
              a: UserSettingsActions.UpdateUserSettingsFailure({
                payload: error,
              }),
            })
          );

          if (!value) {
            expect(toastService.error).toHaveBeenCalled();
          } else {
            expect(toastService.error).not.toHaveBeenCalled();
          }

          expect(userSettingsConfig.hideFailureToast).toBe(value);
        }
      );

      it(
        'should emit a success toast based on the config, when an updateUserAppAndCustomerData successfull. config : ' +
          value,
        () => {
          const userSettingsConfig = TestBed.inject(UserSettingsConfig);
          userSettingsConfig.hideSucessToast = value;

          const toastService = TestBed.inject(ToastService);
          jest.spyOn(toastService, 'success');

          const userSettingsService = TestBed.inject(UserSettingsService);
          actions$ = hot('a', {
            a: UserSettingsActions.UpdateUserSettings({ propertyPath: 'mock-property', payload: userAppData }),
          });
          const serviceSpy = jest
            .spyOn(userSettingsService, 'updateUserAppAndCustomerData')
            .mockReturnValue(<any>of(userAppData));

          effects = TestBed.inject(SharedSettingsEffects);
          expect(effects.updateUserSettings$).toBeObservable(
            hot('a', {
              a: UserSettingsActions.UpdateUserSettingsSuccess({
                payload: userAppData.value,
              }),
            })
          );

          expect(serviceSpy).toHaveBeenCalledTimes(1);

          if (!value) {
            expect(toastService.success).toHaveBeenCalled();
          } else {
            expect(toastService.success).not.toHaveBeenCalled();
          }

          expect(userSettingsConfig.hideSucessToast).toBe(value);
        }
      );
    });
  });
});
