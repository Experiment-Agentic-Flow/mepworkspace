import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsGroupsService } from './application-settings-groups.service';
import { ApplicationSettingsGroupsConfig } from '../config/application-settings-groups.config';

describe('ApplicationSettingsGroupsService', () => {
  let service: ApplicationSettingsGroupsService;
  let configStub: ApplicationSettingsGroupsConfig;

  beforeEach(() => {
    configStub = {
      applicationSettingsURI: 'appsettings',
    } as ApplicationSettingsGroupsConfig;
    TestBed.configureTestingModule({
      providers: [ApplicationSettingsGroupsService, { provide: ApplicationSettingsGroupsConfig, useValue: configStub }],
    });
    service = TestBed.inject(ApplicationSettingsGroupsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
