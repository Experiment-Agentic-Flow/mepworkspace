import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { ApplicationSettingsFacade } from '../+state/application-settings/application-settings.facade';
import { ApplicationSettingsApiService } from './application-settings-api.service';
import { BehaviorSubject, of } from 'rxjs';
import { ApplicationSettings, CompanyDetails, Region } from '@hcworkspace/shared/application-settings/model';

describe('ApplicationSettingsApiService', () => {
  let applicationSettingsFacade: ApplicationSettingsFacade;

  beforeEach(() => {
    const region = signal('US' as const);
    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      get region() {
        return region;
      },
      region$: of('US' as Region),
      applicationSettings$: of({} as ApplicationSettings),
    });

    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsApiService,
        { provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade },
      ],
    });
  });

  describe('region', () => {
    it('should be region from ApplicationSettingsFacade', () => {
      const api = TestBed.inject(ApplicationSettingsApiService);
      expect(api.region).toBe(applicationSettingsFacade.region);
    });
  });

  describe('applicationSettings$', () => {
    it('should be applicationSettings$ from ApplicationSettingsFacade', () => {
      const api = TestBed.inject(ApplicationSettingsApiService);
      expect(api.applicationSettings$).toBe(applicationSettingsFacade.applicationSettings$);
    });
  });

  describe('applicationSettings', () => {
    it('should be applicationSettings from ApplicationSettingsFacade', () => {
      const api = TestBed.inject(ApplicationSettingsApiService);
      expect(api.applicationSettings).toBe(applicationSettingsFacade.applicationSettings);
    });
  });
  describe('saveCompanyDetails', () => {
    it('should call applicationSettingsFacade.saveCompanyDetails with provided company details', () => {
      const api = TestBed.inject(ApplicationSettingsApiService);
      const companyDetails: CompanyDetails = {
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'TS',
        postalCode: '12345',
        country: 'Test Country',
      } as CompanyDetails;

      jest.spyOn(applicationSettingsFacade, 'saveCompanyDetails');

      api.saveCompanyDetails(companyDetails);

      expect(applicationSettingsFacade.saveCompanyDetails).toHaveBeenCalledWith(companyDetails);
    });
  });

  describe('countryCode$', () => {
    it('should map the facade region stream to country codes', () => {
      const region$ = new BehaviorSubject<Region | null>('US');
      applicationSettingsFacade.region$ = region$.asObservable();

      const api = TestBed.inject(ApplicationSettingsApiService);
      const countryCodes: string[] = [];

      api.countryCode$.subscribe((countryCode) => {
        countryCodes.push(countryCode);
      });

      region$.next('UK');
      region$.next(null);

      expect(countryCodes).toEqual(['US', 'GB', '']);
    });
  });

  describe('loadCompanyDetails', () => {
    it('should call applicationSettingsFacade.loadCompanyDetails', () => {
      const api = TestBed.inject(ApplicationSettingsApiService);
      const mockResult = of({ success: true });

      jest.spyOn(applicationSettingsFacade, 'loadCompanyDetails');

      const result = api.loadCompanyDetails('customerId123');

      expect(applicationSettingsFacade.loadCompanyDetails).toHaveBeenCalledWith('customerId123');
    });
  });

  describe('companyDetails', () => {
    it('should be companyDetails from ApplicationSettingsFacade', () => {
      const api = TestBed.inject(ApplicationSettingsApiService);
      expect(api.companyDetails).toBe(applicationSettingsFacade.companyDetails);
    });
  });
});
