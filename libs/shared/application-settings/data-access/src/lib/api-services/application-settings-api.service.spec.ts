import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsApiService } from './application-settings-api.service';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { applicationSettingsQuery } from '../+state/application-settings/application-settings.selectors';

describe('ApplicationSettingsApiService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApplicationSettingsApiService, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('region$', () => {
    it('should provide the region', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(applicationSettingsQuery.getRegion, "US");

      const subject = TestBed.inject(ApplicationSettingsApiService);
      let regionData;
      subject.region$.subscribe((region) => (regionData = region));

      expect(regionData).toEqual('US');
    });
  });
});
