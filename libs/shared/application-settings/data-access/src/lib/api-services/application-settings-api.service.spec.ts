import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { ApplicationSettingsFacade } from '../+state/application-settings/application-settings.facade';
import { ApplicationSettingsApiService } from './application-settings-api.service';

describe('ApplicationSettingsApiService', () => {
  let applicationSettingsFacade: ApplicationSettingsFacade;

  beforeEach(() => {
    const region = signal('US' as const);
    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      get region() {
        return region;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsApiService,
        { provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade },
      ],
    });
  });

  describe('region', () => {
    it('should be region from ApplicationSettingsFacade', () => {
      const api = TestBed.inject(ApplicationSettingsApiService);
      expect(api.region).toBe(applicationSettingsFacade.region);
    });
  });
});
