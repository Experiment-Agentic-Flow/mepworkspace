import { TestBed } from '@angular/core/testing';
import { RegionalSettingsService } from './regional-settings.service';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { USSettings, CASettings, Region } from '@hcworkspace/data-models/estimate-models';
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
    })
  });

  it('should be created', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    expect(service).toBeTruthy();
  });

  it('should return UKSettings typeof object for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = true;
    const appSettingsStateService = TestBed.get(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const ukSettings = [];
    service.buildSettings('UK').subscribe(value => {
      ukSettings.push(value);
    });
    expect(ukSettings).not.toBeNull();
    expect(ukSettings[0].luckinsIdentifier).toEqual(identifier);
    expect(ukSettings[0].contractManagementEnabled).toEqual(contractManagementEnabled);
  });

  it('should throw an error if identifier is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = undefined;
    const contractManagementEnabled = true;
    const appSettingsStateService = TestBed.get(AppSettingsStateService) as AppSettingsStateService;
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

  it('should throw an error if the response from Contract Management is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = undefined;
    const appSettingsStateService = TestBed.get(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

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
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);

    const usSettings = [];
    service.buildSettings('US').subscribe(value => {
      usSettings.push(value);
    });
    expect(usSettings).not.toBeNull();
    expect(usSettings[0]).toEqual(jasmine.any(USSettings));
  });

  it('should return CASettings typeof object for "CA" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);

    const caSettings = [];
    service.buildSettings('CA').subscribe(value => {
      caSettings.push(value);
    });

    expect(caSettings).not.toBeNull();
    expect(caSettings[0]).toEqual(jasmine.any(CASettings));
  });

  it('should return USSettings typeof object as default', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);

    const settings = [];
    service.buildSettings('SW' as Region).subscribe(value => {
      settings.push(value);
    });

    expect(settings).not.toBeNull();
    expect(settings[0]).toEqual(jasmine.any(USSettings));
  });

  it('should return EUSettings typeof object for "CH" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = true;

    const appSettingsStateService = TestBed.get(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe(value => {
      chSettings.push(value);
    });

    expect(chSettings).not.toBeNull();
    expect(chSettings[0].luckinsIdentifier).toEqual(identifier);
    expect(chSettings[0].contractManagementEnabled).toEqual(contractManagementEnabled);
  });

  it('should throw an error if Luckins identifier is undefined for "CH" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = undefined;
    const contractManagementEnabled = true;
    const appSettingsStateService = TestBed.get(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(appSettingsStateService, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe({
      error: value => {
        chSettings.push(value);
      }
    });

    expect(chSettings.length).toEqual(1);
    expect(chSettings[0] === 'Luckins identifier is invalid!');
  });

  it('should include the created UK Luckins identifier when the region is UK', () => {
    const appSettingsStateService = TestBed.get(AppSettingsStateService) as AppSettingsStateService;
    appSettingsStateService.selectedCustomer$ = of(<any>{ accountName: '' });
    appSettingsStateService.createContractManagementDb = () => of(false);
    appSettingsStateService.createLuckinsCustomer = jasmine.createSpy('createLuckinsCustomer').withArgs(jasmine.any(String), 'UK').and.returnValue(of("uk-identifier"))
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    
    // Act
    const settings = [];
    service.buildSettings('UK').subscribe(value => settings.push(value));
    
    // Assert
    expect(settings[0].luckinsIdentifier).toEqual("uk-identifier");
  });

  it('should include the created Swiss Luckins identifier when the region is CH', () => {
    const appSettingsStateService = TestBed.get(AppSettingsStateService) as AppSettingsStateService;
    appSettingsStateService.selectedCustomer$ = of(<any>{ accountName: '' });
    appSettingsStateService.createContractManagementDb = () => of(false);
    appSettingsStateService.createLuckinsCustomer = jasmine.createSpy('createLuckinsCustomer').withArgs(jasmine.any(String), 'CH').and.returnValue(of("swiss-identifier"))
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    
    // Act
    const settings = [];
    service.buildSettings('CH').subscribe(value => settings.push(value));
    
    // Assert
    expect(settings[0].luckinsIdentifier).toEqual("swiss-identifier");
  });
});
