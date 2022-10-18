import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';

import { ApplicationSettingsEffects } from './application-settings.effects';
import {
  ApplicationSettingsError,
  LoadUserAppSettings,
  UserAppSettingsLoaded,
  UserAppSettingsLoadError,
  SaveUserAppSettings,
  UserAppSettingsSaved,
  UserAppSettingsSaveError,
  ReadyForGainsightCall,
} from './application-settings.actions';
import { RegionalSettingsService } from '../services/regional-settings.service';
import { Router } from '@angular/router';
import { DataPersistence, NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { UserSettingsService } from '../services/user-settings.service';
import { UserData } from '../models/company-settings.model';
import { hot, cold } from 'jasmine-marbles';

describe('ApplicationSettings Effects', () => {
  let actions$: Observable<any>;
  let subject: ApplicationSettingsEffects;

  const userSettingsServiceStub: UserSettingsService = <any>{
    getUserAppData(): any {},
    saveUserAppData: function () {},
  };

  const regionalSettingsServiceStub: RegionalSettingsService = <any>{
    buildSettings(): any {},
  };

  const router: Router = <any>{
    navigate() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ApplicationSettingsEffects,
        DataPersistence,
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: UserSettingsService, useFactory: () => userSettingsServiceStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('loadUserAppSettings$', () => {
    it('should return a UserAppSettingsLoaded action with the payload result from the service', () => {
      actions$ = of(new LoadUserAppSettings());

      const userSettingsService = TestBed.inject(UserSettingsService);
      const toReturnData: UserData = <any>{ value: 'mock user data' };
      const serviceSpy = spyOn(userSettingsService, 'getUserAppData').and.returnValue(of(toReturnData) as any);

      let resultData: any = null;
      subject.loadUserAppSettings$.subscribe((d) => (resultData = d));

      expect(resultData).toEqual(new UserAppSettingsLoaded(toReturnData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a UserAppSettingsLoadError when an error happens', () => {
      actions$ = hot('a', { a: new LoadUserAppSettings() });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error happened!';
      spyOn(userSettingsService, 'getUserAppData').and.returnValue(cold('#', {}, error));
      expect(subject.loadUserAppSettings$).toBeObservable(hot('a', { a: new UserAppSettingsLoadError(error) }));
    });
  });

  describe('saveUserAppSettings$', () => {
    const userAppData: UserData = {
      id: '11',
      value: 'mock user data',
    };

    it('should return a SaveUserAppSettings action with a SaveUserAppSettings payload', () => {
      const userSettingsService = TestBed.inject(UserSettingsService);
      const serviceSpy = spyOn(userSettingsService, 'saveUserAppData').and.returnValue(of(userAppData) as any);

      actions$ = of(new SaveUserAppSettings(userAppData));

      const resultData = [];
      subject.saveUserAppSettings$.subscribe((d) => resultData.push(d));

      expect(resultData[0]).toEqual(new UserAppSettingsSaved(userAppData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', { a: new SaveUserAppSettings(userAppData) });

      const userSettingsService = TestBed.inject(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserAppData').and.returnValue(cold('#', {}, error));
      expect(subject.saveUserAppSettings$).toBeObservable(hot('a', { a: new UserAppSettingsSaveError(error) }));
    });
  });
});
