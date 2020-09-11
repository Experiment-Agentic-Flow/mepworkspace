import { TestBed, inject } from '@angular/core/testing';
import { SettingsService } from './settings.service';
import { KEY_BINDING_ACTION } from '@hcworkspace/data-models/estimate-models';

describe('SettingsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SettingsService]
    });
  });

  it('should be created', inject([SettingsService], (service: SettingsService) => {
    expect(service).toBeTruthy();
  }));

  it('should get Default Keybindings', inject([SettingsService], (service: SettingsService) => {
    const keybindings = service.getDefaultKeybindings();
    expect(keybindings[KEY_BINDING_ACTION.pan]).toBe('p');
    expect(keybindings[KEY_BINDING_ACTION.polar]).toBe('Control');
  }));

  it('should get Default User Settings', inject([SettingsService], (service: SettingsService) => {
    const defaultUserSettings = service.getDefaultUserSettings('userId');
    expect(defaultUserSettings.userId).toBe('userId');
    expect(defaultUserSettings.adderValue).toBe(0);
  }));

  it('should generate snap angles', inject([SettingsService], (service: SettingsService) => {
    const snapAngles = service.getSnapAngles(45);
    expect(snapAngles.length).toBe(9);
    expect(snapAngles[0]).toBe(0);
    expect(snapAngles[8]).toBe(360);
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
