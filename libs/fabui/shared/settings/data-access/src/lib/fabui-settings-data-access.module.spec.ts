import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SettingsDataAccessConfig } from './config/settings.config';
import { FabuiSettingsDataAccessModule } from './fabui-settings-data-access.module';

describe('FabuiSettingsDataAccessModule', () => {
  it('should provide config via forRoot', () => {
    const config = { corsaApiUrl: 'http://api.test' } as SettingsDataAccessConfig;

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}, {}), EffectsModule.forRoot([]), FabuiSettingsDataAccessModule.forRoot(config)],
    });

    const injected = TestBed.inject(SettingsDataAccessConfig);
    expect(injected.corsaApiUrl).toBe('http://api.test');
  });
});
