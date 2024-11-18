import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  ApplicationSettings,
  DiscriminatorIndustry,
  Region,
  RegionalSettings,
} from '@hcworkspace/shared/application-settings/model';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';

import { ApplicationSettingsService } from '../../services/application-settings.service';
import { RegionalSettingsService } from '../../services/regional-settings.service';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsEffects } from './application-settings.effects';
import { ApplicationSettingsFacade } from './application-settings.facade';

describe('ApplicationSettingsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const applicationSettingsServiceStub: ApplicationSettingsService = <any>{
      getApplicationSettings() {},
      saveApplicationSettings() {},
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ApplicationSettingsEffects,
        {
          provide: ApplicationSettingsFacade,
          useFactory: () =>
            MockService(ApplicationSettingsFacade, {
              regionSettings$: of({}),
            }),
        },
        { provide: ApplicationSettingsService, useFactory: () => applicationSettingsServiceStub },
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadApplicationSettings$', () => {
    it('should call getApplicationSettings and return loadApplicationSettingsSuccess when region and selected industries are configured', () => {
      actions$ = of(ApplicationSettingsActions.loadApplicationSettings);

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const applicationSettings: ApplicationSettings = {
        region: 'UK',
        tenant: '123',
        regionSettings: '',
        isEditMode: false,
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
        industry: DiscriminatorIndustry.Mechanical,
      };

      const serviceSpy = jest
        .spyOn(applicationSettingsService, 'getApplicationSettings')
        .mockReturnValue(of(applicationSettings));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.loadApplicationSettings$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(
        ApplicationSettingsActions.loadApplicationSettingsSuccess({
          applicationSettings: applicationSettings,
        })
      );
    });

    [
      { region: 'UK', selectedIndustries: [] },
      { region: null, selectedIndustries: [] },
      { region: undefined, selectedIndustries: [] },
      { region: null, selectedIndustries: [DiscriminatorIndustry.Mechanical] },
      { region: undefined, selectedIndustries: [DiscriminatorIndustry.Mechanical] },
    ].forEach((testCase) => {
      it(`should call getApplicationSettings and return selectRegionForApplicationSettings action when region or selected industries are NOT configured`, (done) => {
        actions$ = of(ApplicationSettingsActions.loadApplicationSettings);
        const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
        const appSettings: ApplicationSettings = {
          region: testCase.region as Region,
          industry: DiscriminatorIndustry.Mechanical,
          tenant: '',
          regionSettings: '',
          isEditMode: false,
          selectedIndustries: testCase.selectedIndustries,
        };
        const serviceSpy = jest
          .spyOn(applicationSettingsService, 'getApplicationSettings')
          .mockReturnValue(of(appSettings));

        const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
        let resultData: any = null;
        subject.loadApplicationSettings$.subscribe((setting) => {
          resultData = setting;
          done();
        });

        expect(serviceSpy).toHaveBeenCalledTimes(1);
        expect(resultData).toEqual(
          ApplicationSettingsActions.selectRegionForApplicationSettings({
            applicationSettings: appSettings,
          })
        );
      });
    });

    it('should emit a ApplicationSettingsError when an error happens', () => {
      actions$ = of(ApplicationSettingsActions.loadApplicationSettings);

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error happened!';
      jest.spyOn(applicationSettingsService, 'getApplicationSettings').mockReturnValue(throwError(error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.loadApplicationSettings$.subscribe((result) => resultData.push(result));
      expect(resultData[0]).toEqual(ApplicationSettingsActions.loadApplicationSettingsFailure({ error }));
    });
  });

  describe('saveApplicationSettings$', () => {
    it('should call saveApplicationSettings from service and return saveApplicationSettingsSuccess action', () => {
      const euSettings: RegionalSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as ApplicationSettings;

      actions$ = of(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const serviceSpy = jest
        .spyOn(applicationSettingsService, 'saveApplicationSettings')
        .mockReturnValue(of(settings));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveApplicationSettings$.subscribe((d) => resultActions.push(d));

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(
        ApplicationSettingsActions.saveApplicationSettingsSuccess({ applicationSettings: settings })
      );
      expect(serviceSpy).toHaveBeenCalledWith(settings);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call toast service when Industry is updated successfully', () => {
      const euSettings: RegionalSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
        selectedIndustries: [],
      } as ApplicationSettings;

      actions$ = of(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      jest.spyOn(applicationSettingsService, 'saveApplicationSettings').mockReturnValue(of(settings));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = jest.spyOn(toastService, 'success');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveApplicationSettings$.subscribe((d) => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a different toast message when Industry is updated successfully', () => {
      const euSettings: RegionalSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
        selectedIndustries: [],
      } as ApplicationSettings;

      actions$ = of(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      jest.spyOn(applicationSettingsService, 'saveApplicationSettings').mockReturnValue(of(settings));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = jest.spyOn(toastService, 'success');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveApplicationSettings$.subscribe((d) => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
      expect(toastServiceSpy).toHaveBeenCalledWith('region.industriesResetSuccessfully');
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      const settings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
        selectedIndustries: [],
      } as ApplicationSettings;

      actions$ = hot('a', { a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }) });
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error!';
      jest.spyOn(applicationSettingsService, 'saveApplicationSettings').mockReturnValue(cold('#', {}, error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.saveApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
    });

    it('should emit ApplicationSettingsError and call toast service when setting is in edit mode and an error happens', () => {
      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = jest.spyOn(toastService, 'error');

      const settings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
        selectedIndustries: [],
      } as ApplicationSettings;

      actions$ = hot('a', { a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }) });
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error!';
      jest.spyOn(applicationSettingsService, 'saveApplicationSettings').mockReturnValue(cold('#', {}, error));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.saveApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('buildApplicationSettings$', () => {
    it('should return SaveApplicationSettings action with a ApplicationSettings payload', () => {
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const regionalSettings: RegionalSettings = {};
      const applicationSettings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: regionalSettings,
        isEditMode: false,
        selectedIndustries: [],
      } as ApplicationSettings;

      const regionalSettingsService = TestBed.inject(RegionalSettingsService);
      const serviceSpy = jest
        .spyOn(regionalSettingsService, 'buildSettings')
        .mockReturnValue(of(applicationSettings.regionSettings));

      actions$ = hot('a', {
        a: ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: applicationSettings }),
      });

      const emits = [];
      subject.buildApplicationSettings$.subscribe((d) => emits.push(d));

      expect(subject.buildApplicationSettings$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: applicationSettings }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      const settings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
        selectedIndustries: [],
      } as ApplicationSettings;

      actions$ = hot('a', {
        a: ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: settings }),
      });
      const regionalSettingsService = TestBed.inject(RegionalSettingsService);
      const error = { message: 'error!' };
      jest.spyOn(regionalSettingsService, 'buildSettings').mockReturnValue(cold('#', {}, error));

      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = jest.spyOn(logsFacade, 'saveLog');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.buildApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
      expect(logsFacadeSpy).toHaveBeenCalled();
    });
  });
});
