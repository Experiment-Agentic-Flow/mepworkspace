import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  ApplicationSettings,
  CompanyDetails,
  CompanyLogoDetails,
  Region,
  RegionalSettings,
} from '@hcworkspace/shared/application-settings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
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
  let mepToastServiceStub: MepToastService;
  let router: Router;
  let applicationSettingsFacadestub: ApplicationSettingsFacade;

  beforeEach(() => {
    applicationSettingsServiceStub = MockService(ApplicationSettingsService);
    spyOnAllFunctions(applicationSettingsServiceStub);

    regionalSettingsServiceStub = MockService(RegionalSettingsService);
    spyOnAllFunctions(regionalSettingsServiceStub);

    toastServiceStub = MockService(ToastService);
    spyOnAllFunctions(toastServiceStub);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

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
          provide: ApplicationSettingsFacade,
          useValue: applicationSettingsFacadestub,
        },
        { provide: ApplicationSettingsService, useValue: applicationSettingsServiceStub },
        { provide: RegionalSettingsService, useValue: regionalSettingsServiceStub },
        { provide: ToastService, useValue: toastServiceStub },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: Router, useValue: router },
        provideMockActions(() => actions$),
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

    [{ region: null }, { region: undefined }].forEach((testCase) => {
      it(`should call getApplicationSettings and return selectRegionForApplicationSettings action when region is NOT configured`, (done) => {
        actions$ = of(ApplicationSettingsActions.loadApplicationSettings);
        const appSettings: ApplicationSettings = {
          region: testCase.region as Region,
          tenant: '',
          regionSettings: '',
          isEditMode: false,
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
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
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
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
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
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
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
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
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
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      } as ApplicationSettings;

      actions$ = hot('a', { a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }) });
      const error = 'error!';
      jest.spyOn(applicationSettingsServiceStub, 'saveApplicationSettings').mockReturnValue(cold('#', {}, error));

      expect(subject.saveApplicationSettings$).toSatisfyOnFlush(() => {
        expect(subject.saveApplicationSettings$).toBeObservable(
          hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
        );
        expect(toastServiceSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('buildApplicationSettings$', () => {
    it('should return SaveApplicationSettings action with a ApplicationSettings payload', () => {
      const regionalSettings: RegionalSettings = {};
      const applicationSettings: ApplicationSettings = {
        region: 'UK',
        tenant: 'customer accountId',
        regionSettings: regionalSettings,
        isEditMode: false,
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
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      } as ApplicationSettings;

      actions$ = hot('a', {
        a: ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: settings }),
      });
      const error = { message: 'error!' };
      jest.spyOn(regionalSettingsServiceStub, 'buildSettings').mockReturnValue(cold('#', {}, error));

      const mepToastServiceSpy = jest.spyOn(mepToastServiceStub, 'error');

      expect(subject.buildApplicationSettings$).toSatisfyOnFlush(() => {
        expect(subject.buildApplicationSettings$).toBeObservable(
          hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
        );

        expect(mepToastServiceSpy).toHaveBeenCalled();
      });
    });
  });
  describe('loadCompanyDetails$', () => {
    it('should call getCompanyDetails and return loadCompanyDetailsSuccess', () => {
      actions$ = of(ApplicationSettingsActions.loadCompanyDetails);

      const companyDetails: CompanyDetails = {
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: 'Suite 100',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'Test Country',
        tenant: 'tenant123',
      };

      const serviceSpy = jest
        .spyOn(applicationSettingsServiceStub, 'getCompanyDetails')
        .mockReturnValue(of(companyDetails));

      const resultData: any = [];
      subject.loadCompanyDetails$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(
        ApplicationSettingsActions.loadCompanyDetailsSuccess({
          companyDetails,
        })
      );
    });

    it('should emit loadCompanyDetailsFailure when an error happens', () => {
      actions$ = of(ApplicationSettingsActions.loadCompanyDetails);

      const error = 'failed to load company details';
      jest.spyOn(applicationSettingsServiceStub, 'getCompanyDetails').mockReturnValue(throwError(error));

      const resultData: any = [];
      subject.loadCompanyDetails$.subscribe((result) => resultData.push(result));

      expect(resultData[0]).toEqual(ApplicationSettingsActions.loadCompanyDetailsFailure({ error }));
    });

    it('should emit loadCompanyDetailsFailure and show toast when an error happens', () => {
      const customerId = 'customer123';
      actions$ = hot('a', { a: ApplicationSettingsActions.loadCompanyDetails({ customerId }) });
      const error = 'failed to load company details';
      jest.spyOn(applicationSettingsServiceStub, 'getCompanyDetails').mockReturnValue(cold('#', {}, error));

      const mepToastServiceSpy = jest.spyOn(mepToastServiceStub, 'error');
      const translocoServiceSpy = jest
        .spyOn(TestBed.inject(TranslocoService), 'translate')
        .mockReturnValue('failedLoadCompanyDetails');

      expect(subject.loadCompanyDetails$).toSatisfyOnFlush(() => {
        expect(subject.loadCompanyDetails$).toBeObservable(
          hot('a', { a: ApplicationSettingsActions.loadCompanyDetailsFailure({ error }) })
        );
        expect(mepToastServiceSpy).toHaveBeenCalledTimes(1);
        expect(mepToastServiceSpy).toHaveBeenCalledWith('failedLoadCompanyDetails');
        expect(translocoServiceSpy).toHaveBeenCalledWith('failedLoadCompanyDetails');
      });
    });

    it('should return loadCompanyDetailsSuccess with empty object when companyDetails is null', () => {
      const customerId = 'customer123';
      actions$ = of(ApplicationSettingsActions.loadCompanyDetails({ customerId }));

      const serviceSpy = jest.spyOn(applicationSettingsServiceStub, 'getCompanyDetails').mockReturnValue(of(null));

      const resultData: any = [];
      subject.loadCompanyDetails$.subscribe((result) => resultData.push(result));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(customerId);
      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(
        ApplicationSettingsActions.loadCompanyDetailsSuccess({
          companyDetails: {} as CompanyDetails,
        })
      );
    });
  });
  describe('saveCompanyDetails$', () => {
    it('should call saveCompanyDetails from service and return saveCompanyDetailsSuccess action', () => {
      const companyLogoDetails = {
        fileContent: 'base64encodedstring',
        mimeType: 'image/png',
        fileName: 'logo.png',
      } as CompanyLogoDetails;

      const companyDetails = {
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: 'Suite 100',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'Test Country',
        tenant: 'tenant123',
        companyLogoDetails,
      } as CompanyDetails;

      actions$ = of(ApplicationSettingsActions.saveCompanyDetails({ companyDetails }));

      const serviceSpy = jest
        .spyOn(applicationSettingsServiceStub, 'saveCompanyDetails')
        .mockReturnValue(of(companyDetails));

      const resultActions = [];
      subject.saveCompanyDetails$.subscribe((d) => resultActions.push(d));

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(ApplicationSettingsActions.saveCompanyDetailsSuccess({ companyDetails }));
      expect(serviceSpy).toHaveBeenCalledWith(companyDetails);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit saveCompanyDetailsFailure and show toast when an error happens', () => {
      const companyDetails = {
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'Test Country',
        tenant: 'tenant123',
      };

      actions$ = hot('a', { a: ApplicationSettingsActions.saveCompanyDetails({ companyDetails }) });
      const error = 'error saving company details';
      jest.spyOn(applicationSettingsServiceStub, 'saveCompanyDetails').mockReturnValue(cold('#', {}, error));

      const mepToastServiceSpy = jest.spyOn(mepToastServiceStub, 'error');
      const translocoServiceSpy = jest
        .spyOn(TestBed.inject(TranslocoService), 'translate')
        .mockReturnValue('failedSaveCompanyDetails');

      expect(subject.saveCompanyDetails$).toSatisfyOnFlush(() => {
        expect(subject.saveCompanyDetails$).toBeObservable(
          hot('a', { a: ApplicationSettingsActions.saveCompanyDetailsFailure({ error }) })
        );
        expect(mepToastServiceSpy).toHaveBeenCalledTimes(1);
        expect(mepToastServiceSpy).toHaveBeenCalledWith('failedSaveCompanyDetails');
        expect(translocoServiceSpy).toHaveBeenCalledWith('failedSaveCompanyDetails');
      });
    });
  });
});
