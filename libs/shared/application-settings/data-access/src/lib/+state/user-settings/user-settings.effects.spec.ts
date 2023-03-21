import { MockService } from 'ng-mocks';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError, EMPTY } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';

import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { UserData } from '@hcworkspace/data-models/estimate-models';


import { RegionalSettingsService } from '../../services/regional-settings.service';
import { UserSettingsService } from '../../services/user-settings.service';
import { UserSettingsFacade } from './user-settings.facade';
import { UserSettingsEffects } from './user-settings.effects';
import * as UserSettingsActions from './user-settings.actions';

describe('UserSettingsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const userSettingsServiceStub: UserSettingsService = <any>{
      getUserData() {},
      saveUserData() {},
      getUserAppData() {},
      saveUserAppData() {},
    };

    const regionalSettingsServiceStub: RegionalSettingsService = <any>{
      buildSettings() {},
    };

    const toastServiceStub: ToastService = <any>{
      error() {},
      success() {},
    };

    const logsFacadeStub: LogsFacade = <any>{
      saveLog() {},
    };

    const router: Router = <any>{
      navigate() {},
    };

    const initialState = <any>{
      customer: <any>{
        customer: <Customer>{
          accountId: '1234',
          accountName: 'customerName',
        },
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        UserSettingsEffects,
        {
          provide: UserSettingsFacade,
          useFactory: () =>
            MockService(UserSettingsFacade),
        },
        { provide: UserSettingsService, useFactory: () => userSettingsServiceStub },
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject<UserSettingsEffects>(UserSettingsEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadUserSettings$', () => {
    it('should return UserSettingsLoaded action with the payload result from the service when region is not null and industry is set', () => {
      actions$ = of(UserSettingsActions.loadUserSettings);

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData: UserData = <any>{
        region: 'UK',
        tenant: '',
        regionSettings: '',
        isEditMode: false,
      };
      spyOn(userSettingsService, 'getUserData').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<UserSettingsEffects>(UserSettingsEffects);

      const resultData: any = [];
      subject.loadUserSettings$.subscribe((result) => resultData.push(result));

      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(
        UserSettingsActions.loadUserSettingsSuccess({ userSettings: toReturnData })
      );
    });

    it('should emit a UserSettingsError when an error happens', () => {
      actions$ = of(UserSettingsActions.loadUserSettings);

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      spyOn(userSettingsService, 'getUserData').and.returnValue(throwError(error));
      const subject = TestBed.inject<UserSettingsEffects>(UserSettingsEffects);

      const resultData: any = [];
      subject.loadUserSettings$.subscribe((result) => resultData.push(result));
      expect(resultData[0]).toEqual(UserSettingsActions.loadUserSettingsFailure({ error }));
    });
  });

  describe('saveUserSettings$', () => {
    it('should return saveUserSettingsSuccess action', () => {
      const settings: UserData = <any>{
        region: 'UK',
        tenant: 'customer accountId',
        isEditMode: false,
      };

      actions$ = of(UserSettingsActions.saveUserSettings({ userSettings: settings }));

      const userSettingsService = TestBed.inject(UserSettingsService);
      const serviceSpy = spyOn(userSettingsService, 'saveUserData').and.returnValue(of(settings));

      const subject = TestBed.inject<UserSettingsEffects>(UserSettingsEffects);
      const resultActions = [];
      subject.saveUserSettings$.subscribe((d) => resultActions.push(d));

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(
        UserSettingsActions.saveUserSettingsSuccess({ userSettings: settings })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit UserSettingsError when an error happens', () => {
      const settings: UserData = <any>{
        region: 'UK',
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      };

      actions$ = hot('a', { a: UserSettingsActions.saveUserSettings({ userSettings: settings }) });
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserData').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<UserSettingsEffects>(UserSettingsEffects);

      expect(subject.saveUserSettings$).toBeObservable(
        hot('a', { a: UserSettingsActions.userSettingsFailure({ error }) })
      );
    });

    it('should emit UserSettingsError and call toast service when setting is in edit mode and an error happens', () => {
      const settings: UserData = <any>{
        region: 'UK',
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      };

      actions$ = hot('a', { a: UserSettingsActions.saveUserSettings({ userSettings: settings }) });
      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserData').and.returnValue(cold('#', {}, error));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastService, 'error');
      const subject = TestBed.inject<UserSettingsEffects>(UserSettingsEffects);

      expect(subject.saveUserSettings$).toBeObservable(
        hot('a', { a: UserSettingsActions.userSettingsFailure({ error }) })
      );
      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });
  });

});
