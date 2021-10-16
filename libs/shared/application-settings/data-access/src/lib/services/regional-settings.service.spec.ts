import { TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { RegionalSettingsService } from './regional-settings.service';
import { USSettings, CASettings, Region, RegionalSettings } from '@hcworkspace/data-models/estimate-models';
import { AppSettingsStateService } from '../application-services/state.service';

describe('RegionalSettingsService', () => {
  beforeEach(() => {
    const appSettingsstateServiceStub: AppSettingsStateService = <any>{
      createLuckinsCustomer: () => {},
      selectedCustomer$: of(<any>{ accountId: '123', accountName: 'name' }),
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        RegionalSettingsService,
        { provide: AppSettingsStateService, useFactory: () => appSettingsstateServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    expect(service).toBeTruthy();
  });

  it('should return USSettings typeof object for "US" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

    const usSettings = [];
    service.buildSettings('US').subscribe((value) => {
      usSettings.push(value);
    });
    expect(usSettings).not.toBeNull();
    expect(usSettings[0]).toEqual(jasmine.any(USSettings));
  });

  it('should return CASettings typeof object for "CA" region', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

    const caSettings = [];
    service.buildSettings('CA').subscribe((value) => {
      caSettings.push(value);
    });

    expect(caSettings).not.toBeNull();
    expect(caSettings[0]).toEqual(jasmine.any(CASettings));
  });

  it('should return USSettings typeof object as default', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

    const settings = [];
    service.buildSettings('SW' as Region).subscribe((value) => {
      settings.push(value);
    });

    expect(settings).not.toBeNull();
    expect(settings[0]).toEqual(jasmine.any(USSettings));
  });

  it('should return existingRegionSettings if you are in the edit mode', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    const regionalSettings: RegionalSettings = {};
    const usSettings = [];
    service.buildSettings('US', regionalSettings).subscribe((value) => {
      usSettings.push(value);
    });
    expect(usSettings).not.toBeNull();
    expect(usSettings[0]).toEqual({});
  });
});
