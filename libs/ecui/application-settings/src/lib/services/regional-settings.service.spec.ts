import { TestBed } from '@angular/core/testing';
import { RegionalSettingsService } from './regional-settings.service';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { AppSettingsStateService } from '../application-services/state.service';
import { CASettings, Region, USSettings } from '../models/company-settings.model';

const appSettingsstateServiceStub: AppSettingsStateService = <any>{
  createLuckinsCustomer: () => {},
  createContractManagementDb: () => {},
  selectedCustomer$: of(<any>{ accountId: '123', accountName: 'name' })
};

describe('RegionalSettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        RegionalSettingsService,
        { provide: AppSettingsStateService, useFactory: () => appSettingsstateServiceStub }
      ]
    })
  );

  it('should be created', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    expect(service).toBeTruthy();
  });

  it('should return UKSettings typeof object for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = true;

    spyOn(appSettingsstateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier) as any);
    spyOn(appSettingsstateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled) as any);

    const ukSettings = [];
    service.buildSettings('UK').subscribe(value => {
      ukSettings.push(value);
    });
    expect(ukSettings).not.toBeNull();
    expect(ukSettings[0].luckinsIdentifier).toEqual(identifier);
    expect(ukSettings[0].contractManagementEnabled).toEqual(contractManagementEnabled);
  });

  it('should throw an error if identifier is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = undefined;
    const contractManagementEnabled = true;

    spyOn(appSettingsstateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier) as any);
    spyOn(appSettingsstateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled) as any);

    const ukSettings = [];
    service.buildSettings('UK').subscribe({
      error: value => {
        ukSettings.push(value);
      }
    });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0] === 'Luckins identifier is invalid!');
  });

  it('should throw an error if the response from Contract Management is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = undefined;

    spyOn(appSettingsstateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier) as any);
    spyOn(appSettingsstateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled) as any);

    const ukSettings = [];
    service.buildSettings('UK').subscribe({
      error: value => {
        ukSettings.push(value);
      }
    });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0] === 'Contract management database creation failed!');
  });

  it('should return USSettings typeof object for "US" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

    const usSettings = [];
    service.buildSettings('US').subscribe(value => {
      usSettings.push(value);
    });
    expect(usSettings).not.toBeNull();
    expect(usSettings[0]).toEqual(jasmine.any(USSettings));
  });

  it('should return CASettings typeof object for "CA" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

    const caSettings = [];
    service.buildSettings('CA').subscribe(value => {
      caSettings.push(value);
    });

    expect(caSettings).not.toBeNull();
    expect(caSettings[0]).toEqual(jasmine.any(CASettings));
  });

  it('should return USSettings typeof object as default', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

    const settings = [];
    service.buildSettings('SW' as Region).subscribe(value => {
      settings.push(value);
    });

    expect(settings).not.toBeNull();
    expect(settings[0]).toEqual(jasmine.any(USSettings));
  });

  it('should return CHSettings typeof object for "CH" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = '12333';

    spyOn(appSettingsstateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier) as any);
    const cmTenantSpy = spyOn(appSettingsstateServiceStub, 'createContractManagementDb');

    const chSettings = [];
    service.buildSettings('CH').subscribe(value => {
      chSettings.push(value);
    });

    expect(chSettings).not.toBeNull();
    expect(chSettings[0].luckinsIdentifier).toEqual(identifier);
    expect(chSettings[0].contractManagementEnabled).toBeFalsy();
    expect(cmTenantSpy).not.toHaveBeenCalled();
  });

  it('should throw an error if Luckins identifier is undefined for "CH" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = undefined;
    const contractManagementEnabled = true;

    spyOn(appSettingsstateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier) as any);
    spyOn(appSettingsstateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled) as any);

    const chSettings = [];
    service.buildSettings('CH').subscribe({
      error: value => {
        chSettings.push(value);
      }
    });

    expect(chSettings.length).toEqual(1);
    expect(chSettings[0] === 'Luckins identifier is invalid!');
  });
});
