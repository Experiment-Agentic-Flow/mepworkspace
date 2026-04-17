import { TestBed } from '@angular/core/testing';
import { SettingsDataAccessConfig } from '../config/settings.config';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(() => {
    const config: SettingsDataAccessConfig = {
      corsaApiUrl: 'http://api.test',
    } as SettingsDataAccessConfig;

    TestBed.configureTestingModule({
      providers: [SettingsService, { provide: SettingsDataAccessConfig, useValue: config }],
    });

    service = TestBed.inject(SettingsService);
  });

  it('should return mocked settings workshops', () => {
    service.getSettings().subscribe((response) => {
      expect(response.workshops).toEqual(['Fabrication Bay A', 'xFabrication Bay B', 'Assembly Floor']);
    });
  });
});
