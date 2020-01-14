import { TestBed } from '@angular/core/testing';
import { RegionalSettingsFactoryService } from './regional-settings.service';
import { USSettings, CASettings, UKSettings } from '../models/company-settings.model';
import { Region } from '../../+state/license/customer.reducer';

describe('RegionalSettingsFactoryService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: RegionalSettingsFactoryService = new RegionalSettingsFactoryService();
    expect(service).toBeTruthy();
  });

  it('should return UKSettings typeof object for "UK" region', () => {
    const service: RegionalSettingsFactoryService = new RegionalSettingsFactoryService();

    const ukSettings = service.buildSettings('UK');
    expect(ukSettings).toEqual(jasmine.any(UKSettings));
  });

  it('should return USSettings typeof object for "US" region', () => {
    const service: RegionalSettingsFactoryService = new RegionalSettingsFactoryService();

    const usSettings = service.buildSettings('US');
    expect(usSettings).toEqual(jasmine.any(USSettings));
  });

  it('should return CASettings typeof object for "CA" region', () => {
    const service: RegionalSettingsFactoryService = new RegionalSettingsFactoryService();

    const caSettings = service.buildSettings('CA');
    expect(caSettings).toEqual(jasmine.any(CASettings));
  });

  it('should return USSettings typeof object as default', () => {
    const service: RegionalSettingsFactoryService = new RegionalSettingsFactoryService();

    const settings = service.buildSettings('SW' as Region);
    expect(settings).toEqual(jasmine.any(USSettings));
  });
});
