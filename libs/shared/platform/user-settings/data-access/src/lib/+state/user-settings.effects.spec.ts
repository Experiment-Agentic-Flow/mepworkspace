import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { UserSettingsConfig } from '../config/user-settings.config';
import { UserSettingsService } from '../services/user-settings.service';
import * as UserSettingsActions from './user-settings.actions';
import { SharedSettingsEffects } from './user-settings.effects';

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

    effects = TestBed.inject(SharedSettingsEffects);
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

    it('should emit a LoadUserSettingsFailure when an error happens', async () => {
      actions$ = of(UserSettingsActions.LoadUserSettings());
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      jest.spyOn(userSettingsService, 'getUserAppAndCustomerData').mockReturnValue(throwError(() => error));

      effects = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      const loadUserSettings = await firstValueFrom(effects.loadUserSettings$);

      expect(loadUserSettings).toEqual(UserSettingsActions.LoadUserSettingsFailure({ error }));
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

    it('should return a SaveUserSettings action with a SaveSettings payload', async () => {
      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = of(UserSettingsActions.SaveUserSettings({ payload: userAppData }));
      const serviceSpy = jest
        .spyOn(userSettingsService, 'saveUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      const saveUserSettings = await firstValueFrom(effects.saveUserSettings$);

      expect(saveUserSettings).toEqual(
        UserSettingsActions.SaveUserSettingsSuccess({
          payload: userAppData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', async () => {
      actions$ = of(UserSettingsActions.SaveUserSettings({ payload: userAppData }));
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      jest.spyOn(userSettingsService, 'saveUserAppAndCustomerData').mockReturnValue(
        throwError(() => {
          return { payload: error };
        })
      );

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      const saveUserSettings = await firstValueFrom(subject.saveUserSettings$);

      expect(saveUserSettings).toEqual(
        UserSettingsActions.SaveUserSettingsFailure({
          payload: error,
        })
      );
    });

    it('should show an error toast when request to saveUserAppAndCustomerData fails', async () => {
      actions$ = of(UserSettingsActions.SaveUserSettings({ payload: userAppData }));
      const userSettingsConfig = TestBed.inject(UserSettingsConfig);
      userSettingsConfig.hideFailureToast = false;

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      jest.spyOn(userSettingsService, 'saveUserAppAndCustomerData').mockReturnValue(
        throwError(() => {
          return { payload: error };
        })
      );

      effects = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      const saveUserSettings = await firstValueFrom(effects.saveUserSettings$);

      expect(saveUserSettings).toEqual(UserSettingsActions.SaveUserSettingsFailure({ payload: error }));
      expect(toastService.error).toHaveBeenCalled();
    });

    it('should not show an error toast when request to saveUserAppAndCustomerData fails', async () => {
      actions$ = of(UserSettingsActions.SaveUserSettings({ payload: userAppData }));
      const userSettingsConfig = TestBed.inject(UserSettingsConfig);
      userSettingsConfig.hideFailureToast = true;

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      jest.spyOn(userSettingsService, 'saveUserAppAndCustomerData').mockReturnValue(
        throwError(() => {
          return { payload: error };
        })
      );

      effects = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      const saveUserSettings = await firstValueFrom(effects.saveUserSettings$);

      expect(saveUserSettings).toEqual(UserSettingsActions.SaveUserSettingsFailure({ payload: error }));
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should show a success toast when request to saveUserAppAndCustomerData succeeds', async () => {
      const userSettingsConfig = TestBed.inject(UserSettingsConfig);
      userSettingsConfig.hideSucessToast = false;

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'success');

      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = of(UserSettingsActions.SaveUserSettings({ payload: userAppData }));
      const serviceSpy = jest
        .spyOn(userSettingsService, 'saveUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      const saveUserSettings = await firstValueFrom(effects.saveUserSettings$);

      expect(saveUserSettings).toEqual(
        UserSettingsActions.SaveUserSettingsSuccess({
          payload: userAppData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalled();
    });

    it('should not show a success toast when request to saveUserAppAndCustomerData succeeds', async () => {
      const userSettingsConfig = TestBed.inject(UserSettingsConfig);
      userSettingsConfig.hideSucessToast = true;

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'success');

      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = of(UserSettingsActions.SaveUserSettings({ payload: userAppData }));
      const serviceSpy = jest
        .spyOn(userSettingsService, 'saveUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      const saveUserSettings = await firstValueFrom(effects.saveUserSettings$);

      expect(saveUserSettings).toEqual(
        UserSettingsActions.SaveUserSettingsSuccess({
          payload: userAppData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.success).not.toHaveBeenCalled();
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

    it('should return a updateUserSettings action with a SaveSettings payload', async () => {
      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = of(
        UserSettingsActions.UpdateUserSettings({ propertyKey: 'mock-property', propertyValue: userAppData })
      );
      const serviceSpy = jest
        .spyOn(userSettingsService, 'updateUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      const updateUserSettings = await firstValueFrom(effects.updateUserSettings$);

      expect(updateUserSettings).toEqual(
        UserSettingsActions.UpdateUserSettingsSuccess({
          payload: userAppData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', async () => {
      actions$ = of(
        UserSettingsActions.UpdateUserSettings({ propertyKey: 'mock-property', propertyValue: userAppData })
      );
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      jest.spyOn(userSettingsService, 'updateUserAppAndCustomerData').mockReturnValue(
        throwError(() => {
          return { payload: error };
        })
      );

      const subject = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      const updateUserSettings = await firstValueFrom(subject.updateUserSettings$);

      expect(updateUserSettings).toEqual(UserSettingsActions.UpdateUserSettingsFailure());
    });

    it('should show error toast when request to updateUserAppAndCustomerData fails', async () => {
      actions$ = of(
        UserSettingsActions.UpdateUserSettings({
          propertyKey: 'mock-property',
          propertyValue: userAppData,
          toastTranslationKeys: { error: 'error' },
        })
      );

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      jest.spyOn(userSettingsService, 'updateUserAppAndCustomerData').mockReturnValue(
        throwError(() => {
          error;
        })
      );

      effects = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      const updateUserSettings = await firstValueFrom(effects.updateUserSettings$);

      expect(updateUserSettings).toEqual(UserSettingsActions.UpdateUserSettingsFailure());
      expect(toastService.error).toHaveBeenCalled();
    });

    it('should not show error toast when request to updateUserAppAndCustomerData fails', async () => {
      actions$ = of(
        UserSettingsActions.UpdateUserSettings({
          propertyKey: 'mock-property',
          propertyValue: userAppData,
        })
      );

      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      jest.spyOn(userSettingsService, 'updateUserAppAndCustomerData').mockReturnValue(
        throwError(() => {
          error;
        })
      );

      effects = TestBed.inject<SharedSettingsEffects>(SharedSettingsEffects);
      const updateUserSettings = await firstValueFrom(effects.updateUserSettings$);

      expect(updateUserSettings).toEqual(UserSettingsActions.UpdateUserSettingsFailure());
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should show success toast when request to updateUserAppAndCustomerData succeeds', async () => {
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'success');

      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = of(
        UserSettingsActions.UpdateUserSettings({
          propertyKey: 'mock-property',
          propertyValue: userAppData,
          toastTranslationKeys: { success: 'success' },
        })
      );
      const serviceSpy = jest
        .spyOn(userSettingsService, 'updateUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      const updateUserSettings = await firstValueFrom(effects.updateUserSettings$);

      expect(updateUserSettings).toEqual(
        UserSettingsActions.UpdateUserSettingsSuccess({
          payload: userAppData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalled();
    });

    it('should not show success toast when request to updateUserAppAndCustomerData succeeds', async () => {
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'success');

      const userSettingsService = TestBed.inject(UserSettingsService);
      actions$ = of(
        UserSettingsActions.UpdateUserSettings({ propertyKey: 'mock-property', propertyValue: userAppData })
      );
      const serviceSpy = jest
        .spyOn(userSettingsService, 'updateUserAppAndCustomerData')
        .mockReturnValue(<any>of(userAppData));

      effects = TestBed.inject(SharedSettingsEffects);
      const updateUserSettings = await firstValueFrom(effects.updateUserSettings$);

      expect(updateUserSettings).toEqual(
        UserSettingsActions.UpdateUserSettingsSuccess({
          payload: userAppData.value,
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.success).not.toHaveBeenCalled();
    });
  });
});
