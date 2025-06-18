import { TestBed } from '@angular/core/testing';
import {
  CanvasSettings,
  defaultKeyboardShortcuts,
  GraphicalTakeoffSettings,
  PerformanceSettings,
  verticalLength,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { sharedGraphicalTakeoffSettingsQuery } from '../+state/shared-graphical-takeoff-settings.selectors';
import { SharedGraphicalTakeoffSettingsFacade } from './shared-graphical-takeoff-settings.facade';

describe('SharedGraphicalTakeoffSettingsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore()],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('graphicalTakeoffSettings$', () => {
    it('should select graphical takeoff settings', (done) => {
      const settings: GraphicalTakeoffSettings = {
        canvasSettings: {} as CanvasSettings,
        performanceSettings: {} as PerformanceSettings,
        keyboardShortcuts: defaultKeyboardShortcuts,
      };
      const store = TestBed.inject(MockStore);
      store.overrideSelector(sharedGraphicalTakeoffSettingsQuery.getGraphicalTakeoffSettings, settings);

      const sharedGraphicalTakeoffSettingsFacade = TestBed.inject(SharedGraphicalTakeoffSettingsFacade);

      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.subscribe((graphicalTakeoffSettings) => {
        expect(graphicalTakeoffSettings).toEqual(settings);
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
      store.overrideSelector(sharedGraphicalTakeoffSettingsQuery.getCanvasSettings, settings);

      const sharedGraphicalTakeoffSettingsFacade = TestBed.inject(SharedGraphicalTakeoffSettingsFacade);

      sharedGraphicalTakeoffSettingsFacade.canvasSettings$.subscribe((canvasSettings) => {
        expect(canvasSettings).toEqual(settings);
        done();
      });
    });
  });
});
