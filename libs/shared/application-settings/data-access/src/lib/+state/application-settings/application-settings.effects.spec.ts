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
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';

import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ApplicationSettingsService } from '../../services/application-settings.service';
import { RegionalSettingsService } from '../../services/regional-settings.service';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsEffects } from './application-settings.effects';
import { ApplicationSettingsFacade } from './application-settings.facade';

describe('ApplicationSettingsEffects', () => {
  let subject: ApplicationSettingsEffects;
  let actions$: Observable<any>;
  let applicationSettingsServiceStub: ApplicationSettingsService;
  let regionalSettingsServiceStub: RegionalSettingsService;
  let toastServiceStub: ToastService;
  let logsFacadeStub: LogsFacade;
  let router: Router;
  let applicationSettingsFacadestub: ApplicationSettingsFacade

  beforeEach(() => {
    applicationSettingsServiceStub = MockService(ApplicationSettingsService);
    spyOnAllFunctions(applicationSettingsServiceStub);

    regionalSettingsServiceStub = MockService(RegionalSettingsService);
    spyOnAllFunctions(regionalSettingsServiceStub);

    toastServiceStub = MockService(ToastService);
    spyOnAllFunctions(toastServiceStub);

    logsFacadeStub = MockService(LogsFacade);
    spyOnAllFunctions(logsFacadeStub);

    router = MockService(Router);
    spyOnAllFunctions(router);

    applicationSettingsFacadestub = MockService(ApplicationSettingsFacade, {
      regionSettings$: of({}),
    });
    spyOnAllFunctions(applicationSettingsFacadestub);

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
          provide: ApplicationSettingsFacade, useValue: applicationSettingsFacadestub
        },
        { provide: ApplicationSettingsService, useValue: applicationSettingsServiceStub },
        { provide: RegionalSettingsService, useValue: regionalSettingsServiceStub },
        { provide: ToastService, useValue: toastServiceStub },
        { provide: LogsFacade, useValue: logsFacadeStub },
        { provide: Router, useValue: router },
        provideMockActions(() => actions$)
      ],
    });

    subject = TestBed.inject(ApplicationSettingsEffects);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('loadApplicationSettings$', () => {
    it('should call getApplicationSettings and return loadApplicationSettingsSuccess when region and selected industries are configured', () => {
      actions$ = of(ApplicationSettingsActions.loadApplicationSettings);

      const applicationSettings: ApplicationSettings = {
        region: 'UK',
        tenant: '123',
        regionSettings: '',
        isEditMode: false,
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical],
        industry: DiscriminatorIndustry.Mechanical,
      };

      const serviceSpy = jest
        .spyOn(applicationSettingsServiceStub, 'getApplicationSettings')
        .mockReturnValue(of(applicationSettings));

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
        const appSettings: ApplicationSettings = {
          region: testCase.region as Region,
          industry: DiscriminatorIndustry.Mechanical,
          tenant: '',
          regionSettings: '',
          isEditMode: false,
          selectedIndustries: testCase.selectedIndustries,
        };
        const serviceSpy = jest
          .spyOn(applicationSettingsServiceStub, 'getApplicationSettings')
          .mockReturnValue(of(appSettings));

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

      const error = 'error happened!';
      jest.spyOn(applicationSettingsServiceStub, 'getApplicationSettings').mockReturnValue(throwError(error));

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

      const serviceSpy = jest
        .spyOn(applicationSettingsServiceStub, 'saveApplicationSettings')
        .mockReturnValue(of(settings));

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
      jest.spyOn(applicationSettingsServiceStub, 'saveApplicationSettings').mockReturnValue(of(settings));

      const toastServiceSpy = jest.spyOn(toastServiceStub, 'success');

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
      jest.spyOn(applicationSettingsServiceStub, 'saveApplicationSettings').mockReturnValue(of(settings));

      const toastServiceSpy = jest.spyOn(toastServiceStub, 'success');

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
      const error = 'error!';
      jest.spyOn(applicationSettingsServiceStub, 'saveApplicationSettings').mockReturnValue(cold('#', {}, error));

      expect(subject.saveApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
    });

    it('should emit ApplicationSettingsError and call toast service when setting is in edit mode and an error happens', () => {
      const toastServiceSpy = jest.spyOn(toastServiceStub, 'error');

      const settings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
        selectedIndustries: [],
      } as ApplicationSettings;

      actions$ = hot('a', { a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }) });
      const error = 'error!';
      jest.spyOn(applicationSettingsServiceStub, 'saveApplicationSettings').mockReturnValue(cold('#', {}, error));

      expect(subject.saveApplicationSettings$).toSatisfyOnFlush(() => {
        expect(subject.saveApplicationSettings$).toBeObservable(
          hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
        );
        expect(toastServiceSpy).toHaveBeenCalledTimes(1);
      })
    });
  });

  describe('buildApplicationSettings$', () => {
    it('should return SaveApplicationSettings action with a ApplicationSettings payload', () => {
      const regionalSettings: RegionalSettings = {};
      const applicationSettings: ApplicationSettings = {
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: regionalSettings,
        isEditMode: false,
        selectedIndustries: [],
      } as ApplicationSettings;

      const serviceSpy = jest
        .spyOn(regionalSettingsServiceStub, 'buildSettings')
        .mockReturnValue(of(applicationSettings.regionSettings));

      actions$ = hot('a', {
        a: ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: applicationSettings }),
      });

      const emits = [];
      subject.buildApplicationSettings$.subscribe((d) => emits.push(d));

      expect(subject.buildApplicationSettings$).toSatisfyOnFlush(() => {
        expect(subject.buildApplicationSettings$).toBeObservable(
          hot('a', {
            a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: applicationSettings }),
          })
        );

        expect(serviceSpy).toHaveBeenCalled();
      });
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
      const error = { message: 'error!' };
      jest.spyOn(regionalSettingsServiceStub, 'buildSettings').mockReturnValue(cold('#', {}, error));

      const logsFacadeSpy = jest.spyOn(logsFacadeStub, 'saveLog');

      expect(subject.buildApplicationSettings$).toSatisfyOnFlush(() => {
        expect(subject.buildApplicationSettings$).toBeObservable(
          hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
        );
        expect(logsFacadeSpy).toHaveBeenCalled();
      })
    });
  });
});
