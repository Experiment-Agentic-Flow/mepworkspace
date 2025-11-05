import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { SchedulesEffects } from './schedules.effects';
import { SchedulesFacade } from './schedules.facade';
import { SchedulesState, initialState, reducer, SCHEDULES_FEATURE_KEY } from './schedules.reducer';

interface TestSchema {
  schedules: SchedulesState;
}

describe('SchedulesFacade', () => {
  let facade: SchedulesFacade;
  let store: Store<TestSchema>;
  const createSchedulesEntity = (id: string, name = '') => ({
    id,
    name: name || `name-${id}`,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(SCHEDULES_FEATURE_KEY, reducer),
          EffectsModule.forFeature([SchedulesEffects]),
        ],
        providers: [SchedulesFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [
          StoreModule.forRoot({}),
          EffectsModule.forRoot([]),
          CustomFeatureModule,
        ],
      })
      class RootModule {}

      TestBed.configureTestingModule({ imports: [RootModule] });
      store = TestBed.inject(Store);
      facade = TestBed.inject(SchedulesFacade);
    });

    /**
     * The initially generated facade::loadSchedules() sets loading to true
     */
    it('loadSchedules() should return empty list with loaded == true', async () => {
      let list = await firstValueFrom(facade.schedules$);
      let isLoaded = await firstValueFrom(facade.loading$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.loadSchedules();

      // After dispatching the action, loading should become true
      isLoaded = await firstValueFrom(facade.loading$);

      expect(isLoaded).toBe(true);
    });
  });
});