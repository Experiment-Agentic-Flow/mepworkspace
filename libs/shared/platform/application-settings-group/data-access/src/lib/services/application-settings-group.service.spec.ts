import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsGroupService } from './application-settings-group.service';
import { ApplicationSettingsGroupConfig } from '../config/application-settings-group.config';

describe('ApplicationSettingsGroupService', () => {
  let service: ApplicationSettingsGroupService;
  let configStub: ApplicationSettingsGroupConfig;

  beforeEach(() => {
    configStub = {
      applicationSettingsURI: 'appsettings',
    } as ApplicationSettingsGroupConfig;
    TestBed.configureTestingModule({
      providers: [ApplicationSettingsGroupService, { provide: ApplicationSettingsGroupConfig, useValue: configStub }],
    });
    service = TestBed.inject(ApplicationSettingsGroupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
