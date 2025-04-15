import { TestBed } from '@angular/core/testing';
import { defaultKeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { graphicalTakeoffSetttingsQuery } from '../+state/shared-graphical-takeoff-settings.selectors';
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
      const settings = {
        keyboardShortcuts: defaultKeyboardShortcuts,
      }
      const store = TestBed.inject(MockStore);
      store.overrideSelector(graphicalTakeoffSetttingsQuery.getGraphicalTakeoffSettings, settings);

      const sharedGraphicalTakeoffSettingsFacade = TestBed.inject(SharedGraphicalTakeoffSettingsFacade);

      sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.subscribe((graphicalTakeoffSettings) => {
        expect(graphicalTakeoffSettings).toEqual(settings);
        done();
      })
    });
  });
});
