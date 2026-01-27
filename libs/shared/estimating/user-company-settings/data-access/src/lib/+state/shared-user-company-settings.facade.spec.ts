import { TestBed } from '@angular/core/testing';
import {
  CanvasSettings,
  defaultKeyboardShortcuts,
  UserCompanySettings,
  PerformanceSettings,
  verticalLength,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { sharedUserCompanySettingsQuery } from './shared-user-company-settings.selectors';
import { SharedUserCompanySettingsFacade } from './shared-user-company-settings.facade';

describe('SharedUserCompanySettingsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore()],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('userCompanySettings$', () => {
    it('should select user company settings', (done) => {
      const settings: UserCompanySettings = {
        canvasSettings: {} as CanvasSettings,
        performanceSettings: {} as PerformanceSettings,
        keyboardShortcuts: defaultKeyboardShortcuts,
      };
      const store = TestBed.inject(MockStore);
      store.overrideSelector(sharedUserCompanySettingsQuery.getUserCompanySettings, settings);

      const sharedUserCompanySettingsFacade = TestBed.inject(SharedUserCompanySettingsFacade);

      sharedUserCompanySettingsFacade.userCompanySettings$.subscribe((userCompanySettings) => {
        expect(userCompanySettings).toEqual(settings);
        done();
      });
    });
  });

  describe('canvasSettings$', () => {
    it('should select graphical takeoff settings', (done) => {
      const settings: CanvasSettings = {
        verticalLength: verticalLength.adder,
      } as CanvasSettings;
      const store = TestBed.inject(MockStore);
      store.overrideSelector(sharedUserCompanySettingsQuery.getCanvasSettings, settings);

      const sharedUserCompanySettingsFacade = TestBed.inject(SharedUserCompanySettingsFacade);

      sharedUserCompanySettingsFacade.canvasSettings$.subscribe((canvasSettings) => {
        expect(canvasSettings).toEqual(settings);
        done();
      });
    });
  });
});
