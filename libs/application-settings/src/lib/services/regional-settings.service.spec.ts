import { TestBed } from '@angular/core/testing';
import { RegionalSettingsService } from './regional-settings.service';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { USSettings, CASettings, Region, EUSettings } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '../application-services/state.service';

describe('RegionalSettingsService', () => {
  beforeEach(() => {
    const appSettingsstateServiceStub: AppSettingsStateService = <any>{
      createLuckinsCustomer: () => {},
      createContractManagementDb: () => {},
      selectedCustomer$: of(<any>{ accountId: '123', accountName: 'name' })
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        RegionalSettingsService,
        { provide: AppSettingsStateService, useFactory: () => appSettingsstateServiceStub }
      ]
    });
  });

  it('should be created', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    expect(service).toBeTruthy();
  });

  it('should return luckins identifiers for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = true;
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const ukSettings = [];
    service.buildSettings('UK').subscribe(value => {
      ukSettings.push(value);
    });
    expect(ukSettings).not.toBeNull();
    expect(ukSettings[0].luckinsIdentifier).toEqual(identifier);
  });

  using
  .cases('UK', 'CH')
  .it('should create Contract Management DB for UK and CH', (region:Region) => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = true ;
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const settings = [];
    service.buildSettings(region).subscribe(value => {
      settings.push(value);
    });
    expect(settings).not.toBeNull();    
    expect(settings[0].contractManagementEnabled).toEqual(contractManagementEnabled);
  });

  using
  .cases('US', 'CA')
  .it('should not create Contract Management DB for US and CA', (region:Region) => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createContractManagementDb');

    const settings = [];
    service.buildSettings(region).subscribe(value => {
      settings.push(value);
    });
    expect(appSettingsStateService.createContractManagementDb).not.toHaveBeenCalled();
  });

  it('should throw an error if identifier is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = undefined;
    const contractManagementEnabled = true;
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const ukSettings = [];
    service.buildSettings('UK').subscribe({
      error: value => {
        ukSettings.push(value);
      }
    });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0] === 'Luckins identifier is invalid!');
  });

  using
  .cases('UK', 'CH')
  .it('should throw an error if the response from Contract Management is undefined for "UK" and "CH" region', (region:Region) => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = undefined;
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const ukSettings = [];
    service.buildSettings(region).subscribe({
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

  it('should include the created UK Luckins identifier when the region is UK', () => {
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    appSettingsStateService.selectedCustomer$ = of(<any>{ accountName: '' });
    appSettingsStateService.createContractManagementDb = () => of(false);
    appSettingsStateService.createLuckinsCustomer = jasmine
      .createSpy('createLuckinsCustomer')
      .withArgs(jasmine.any(String), 'UK')
      .and.returnValue(of('uk-identifier'));
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

    // Act
    const settings = [];
    service.buildSettings('UK').subscribe(value => settings.push(value));

    // Assert
    expect(settings[0].luckinsIdentifier).toEqual('uk-identifier');
  });

  it('should return luckins identifiers for swiss german and french language', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifierDE = 'identifierDE';
    const identifierFR = 'identifierFR';
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.callFake((_, region) => {
      if (region === 'DECH') return of(identifierDE);
      else if (region === 'FRCH') return of(identifierFR);
    });
    const contractManagementEnabled = true;
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe(value => {
      chSettings.push(value);
    });

    expect(chSettings).not.toBeNull();
    expect(chSettings[0].DECH.luckinsIdentifier).toEqual(identifierDE);
    expect(chSettings[0].FRCH.luckinsIdentifier).toEqual(identifierFR);
  });

  it('should throw an error if Luckins identifier is undefined for "CH" region for german language', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.callFake((_, region) => {
      if (region === 'DECH') return of(undefined);
      else if (region === 'FRCH') return of('identifierFR');
    });
    const contractManagementEnabled = undefined;
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe({
      error: value => {
        chSettings.push(value);
      }
    });

    expect(chSettings.length).toEqual(1);
    expect(chSettings[0] === 'Luckins identifier is invalid for swiss german language!');
  });

  it('should throw an error if Luckins identifier is undefined for "CH" region for french language', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.callFake((_, region) => {
      if (region === 'DECH') return of('identifierDE');
      else if (region === 'FRCH') return of(undefined);
    });
    const contractManagementEnabled = undefined;
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe({
      error: value => {
        chSettings.push(value);
      }
    });

    expect(chSettings.length).toEqual(1);
    expect(chSettings[0] === 'Luckins identifier is invalid for swiss french language!');
  });

  it('should return existing region settings when edit mode', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer');
    spyOn(appSettingsStateService, 'createContractManagementDb');

    const ukSettings = [];
    service
      .buildSettings('UK', <EUSettings>{ luckinsIdentifier: '123456', contractManagementEnabled: true })
      .subscribe(value => {
        ukSettings.push(value);
      });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0].luckinsIdentifier).toEqual('123456');
    expect(ukSettings[0].contractManagementEnabled).toBeTruthy();
    expect(appSettingsStateService.createLuckinsCustomer).not.toHaveBeenCalled();
    expect(appSettingsStateService.createContractManagementDb).not.toHaveBeenCalled();
  });
});
