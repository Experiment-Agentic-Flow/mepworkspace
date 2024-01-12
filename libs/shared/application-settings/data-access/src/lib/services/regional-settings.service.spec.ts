import { TestBed } from '@angular/core/testing';
import { CASettings, Region, USSettings } from '@hcworkspace/data-models/estimate-models';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { StateService as AppSettingsStateService } from '../application-services/state.service';
import { RegionalSettingsService } from './regional-settings.service';

describe('RegionalSettingsService', () => {
  beforeEach(() => {
    const appSettingsStateServiceStub: AppSettingsStateService = <any>{
      customerName$: of('name'),
    };

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        RegionalSettingsService,
        { provide: AppSettingsStateService, useFactory: () => appSettingsStateServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);
    expect(service).toBeTruthy();
  });

  describe('buildSettings-US region', () => {
    it('should return USSettings typeof object for "US" region', () => {
      const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

      const usSettings = [];
      service.buildSettings('US').subscribe((value) => {
        usSettings.push(value);
      });
      expect(usSettings).not.toBeNull();
      expect(usSettings[0]).toEqual(jasmine.any(USSettings));
    });
  });

  describe('buildSettings-CA region', () => {
    it('should return CASettings typeof object for "CA" region', () => {
      const service: RegionalSettingsService = TestBed.inject(RegionalSettingsService);

      const caSettings = [];
      service.buildSettings('CA').subscribe((value) => {
        caSettings.push(value);
      });

      expect(caSettings).not.toBeNull();
      expect(caSettings[0]).toEqual(jasmine.any(CASettings));
    });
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
});
