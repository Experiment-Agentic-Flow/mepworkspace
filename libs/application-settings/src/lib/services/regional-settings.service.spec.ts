import { TestBed } from '@angular/core/testing';
import { RegionalSettingsService } from './regional-settings.service';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { USSettings, CASettings, Region, EUSettings, ApplicationType } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '../application-services/state.service';

describe('RegionalSettingsService', () => {
  beforeEach(() => {
    const appSettingsstateServiceStub: AppSettingsStateService = <any>{
      createLuckinsCustomer: () => {},
      customerName$: of('name'),
      applicationId$: of()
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
  it('should assign applicationId$ from  appSettingsStateService ', () => {
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    appSettingsStateService.applicationId$ = of(ApplicationType.LiveCount);
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
  
    service.applicationId  = ApplicationType.LiveCount;
    expect(service.applicationId).toEqual(ApplicationType.LiveCount)
  });
  it('should return luckins identifiers for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = '12333';
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));

    const ukSettings = [];
    service.buildSettings('UK').subscribe(value => {
      ukSettings.push(value);
    });
    expect(ukSettings).not.toBeNull();
    expect(ukSettings[0].luckinsIdentifier).toEqual(identifier);
  });

  it('should throw an error if identifier is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const identifier = undefined;
    const appSettingsStateService = TestBed.inject(AppSettingsStateService) as AppSettingsStateService;
    spyOn(appSettingsStateService, 'createLuckinsCustomer').and.returnValue(of(identifier));

    const ukSettings = [];
    service.buildSettings('UK').subscribe({
      error: value => {
        ukSettings.push(value);
      }
    });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0] === 'Luckins identifier is invalid!');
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

  it('should return UKSettings typeof object for "UK" region if application id is livecount', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
     service.applicationId =  ApplicationType.LiveCount;
    const UKSettings = [];
    service.buildSettings('UK').subscribe(value => {
      UKSettings.push(value);
    });

    expect(UKSettings).not.toBeNull();
  });

  it('should return LCCHSettings typeof object for "CH" region if application id is livecount', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
     service.applicationId =  ApplicationType.LiveCount;
    const LCCHSettings = [];
    service.buildSettings('CH').subscribe(value => {
      LCCHSettings.push(value);
    });

    expect(LCCHSettings).not.toBeNull();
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
    appSettingsStateService.customerName$ = of('');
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

    const ukSettings = [];
    service
      .buildSettings('UK', <EUSettings>{ luckinsIdentifier: '123456'})
      .subscribe(value => {
        ukSettings.push(value);
      });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0].luckinsIdentifier).toEqual('123456');
    expect(appSettingsStateService.createLuckinsCustomer).not.toHaveBeenCalled();
  });
});
