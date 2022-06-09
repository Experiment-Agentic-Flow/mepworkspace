import { TestBed, inject } from '@angular/core/testing';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SettingsService],
    });
  });

  it('should be created', inject([SettingsService], (service: SettingsService) => {
    expect(service).toBeTruthy();
  }));

  it('should get Default User Settings', inject([SettingsService], (service: SettingsService) => {
    const defaultUserSettings = service.getDefaultUserSettings('userId');
    expect(defaultUserSettings.userId).toBe('userId');
    expect(defaultUserSettings.adderValue).toBe(0);
  }));

  it('should get Default App Settings', inject([SettingsService], (service: SettingsService) => {
    const defaultAppSettings = service.getDefaultAppSettings();
    expect(defaultAppSettings.drawingId).toBe('drawingid');
    expect(defaultAppSettings.jobId).toBe('jobid');
  }));

  it('should get Default Systems', inject([SettingsService], (service: SettingsService) => {
    const defaultSystems = service.getDefaultSystems();
    expect(defaultSystems.length).toBe(1);
  }));

  it('should get Default Styles', inject([SettingsService], (service: SettingsService) => {
    const defaultStyles = service.getDefaultStyles();
    expect(defaultStyles.length).toBe(1);
  }));

  it('should get Default Takeoff Items', inject([SettingsService], (service: SettingsService) => {
    const defaultTakeoff = service.getDefaultTakeoffItems();
    expect(defaultTakeoff.length).toBe(1);
  }));
});
