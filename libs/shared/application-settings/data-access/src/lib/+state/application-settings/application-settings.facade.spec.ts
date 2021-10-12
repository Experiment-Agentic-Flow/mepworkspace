// import { NgModule } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/angular/testing';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule, Store } from '@ngrx/store';

// import { NxModule } from '@nrwl/angular';

// import { ApplicationSettingsEntity } from './application-settings.models';
// import { ApplicationSettingsEffects } from './application-settings.effects';
// import { ApplicationSettingsFacade } from './application-settings.facade';

// import * as ApplicationSettingsSelectors from './application-settings.selectors';
// import * as ApplicationSettingsActions from './application-settings.actions';
// import { APPLICATION_SETTINGS_FEATURE_KEY, State, initialState, reducer } from './application-settings.reducer';

// interface TestSchema {
//   applicationSettings: State;
// }

// describe('ApplicationSettingsFacade', () => {
//   let facade: ApplicationSettingsFacade;
//   let store: Store<TestSchema>;
//   const createApplicationSettingsEntity = (id: string, name = '') =>
//     ({
//       id,
//       name: name || `name-${id}`,
//     } as ApplicationSettingsEntity);

//   beforeEach(() => {});

//   describe('used in NgModule', () => {
//     beforeEach(() => {
//       @NgModule({
//         imports: [
//           StoreModule.forFeature(APPLICATION_SETTINGS_FEATURE_KEY, reducer),
//           EffectsModule.forFeature([ApplicationSettingsEffects]),
//         ],
//         providers: [ApplicationSettingsFacade],
//       })
//       class CustomFeatureModule {}

//       @NgModule({
//         imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
//       })
//       class RootModule {}
//       TestBed.configureTestingModule({ imports: [RootModule] });

//       store = TestBed.get(Store);
//       facade = TestBed.get(ApplicationSettingsFacade);
//     });

//     /**
//      * The initially generated facade::loadAll() returns empty array
//      */
//     it('loadAll() should return empty list with loaded == true', async (done) => {
//       try {
//         let list = await readFirst(facade.allApplicationSettings$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.dispatch(ApplicationSettingsActions.loadApplicationSettings());

//         list = await readFirst(facade.allApplicationSettings$);
//         isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });

//     /**
//      * Use `loadApplicationSettingsSuccess` to manually update list
//      */
//     it('allApplicationSettings$ should return the loaded list; and loaded flag == true', async (done) => {
//       try {
//         let list = await readFirst(facade.allApplicationSettings$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.dispatch(
//           ApplicationSettingsActions.loadApplicationSettingsSuccess({
//             applicationSettings: [createApplicationSettingsEntity('AAA'), createApplicationSettingsEntity('BBB')],
//           })
//         );

//         list = await readFirst(facade.allApplicationSettings$);
//         isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(2);
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });
//   });
// });
