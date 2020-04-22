import { async, TestBed } from '@angular/core/testing';
import { SettingsServiceModule } from './settings-service.module';
import { SettingsServiceConfig } from './config/settings-service-config';
import { SettingsServiceConfigService } from './config/settings-service-configuration-service';

describe('SettingsServiceModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SettingsServiceModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SettingsServiceModule).toBeDefined();
  });

  it('should check forRoot method', () => {
    let config: SettingsServiceConfig = { settingsServiceURI : 'settingsServiceURI' };
    let module = SettingsServiceModule.forRoot(config);
    expect(module.providers[0]).toEqual({ provide: SettingsServiceConfigService, useValue: { settingsServiceURI : 'settingsServiceURI' } })
  })
});
