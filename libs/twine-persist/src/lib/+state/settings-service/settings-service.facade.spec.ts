// import { NgModule } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/angular/testing';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule, Store } from '@ngrx/store';

// import { NxModule } from '@nrwl/angular';

// import { SettingsServiceEffects } from './settings-service.effects';
// import { SettingsServiceFacade } from './settings-service.facade';

// import { settingsServiceQuery } from './settings-service.selectors';
// import { LoadSettingsService, SettingsServiceLoaded } from './settings-service.actions';
// import { SettingsServiceState, Entity, initialState, settingsServiceReducer } from './settings-service.reducer';

// interface TestSchema {
//   settingsService: SettingsServiceState;
// }

// describe('SettingsServiceFacade', () => {
//   let facade: SettingsServiceFacade;
//   let store: Store<TestSchema>;
//   let createSettingsService;

//   beforeEach(() => {
//     createSettingsService = (id: string, name = ''): Entity => ({
//       id,
//       name: name || `name-${id}`
//     });
//   });

//   describe('used in NgModule', () => {
//     beforeEach(() => {
//       @NgModule({
//         imports: [
//           StoreModule.forFeature('settingsService', settingsServiceReducer, { initialState }),
//           EffectsModule.forFeature([SettingsServiceEffects])
//         ],
//         providers: [SettingsServiceFacade]
//       })
//       class CustomFeatureModule {}

//       @NgModule({
//         imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
//       })
//       class RootModule {}
//       TestBed.configureTestingModule({ imports: [RootModule] });

//       store = TestBed.get(Store);
//       facade = TestBed.get(SettingsServiceFacade);
//     });

//     /**
//      * The initially generated facade::loadAll() returns empty array
//      */
//     it('loadAll() should return empty list with loaded == true', async done => {
//       try {
//         let list = await readFirst(facade.allSettingsService$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.loadAll();

//         list = await readFirst(facade.allSettingsService$);
//         isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });

//     /**
//      * Use `SettingsServiceLoaded` to manually submit list for state management
//      */
//     it('allSettingsService$ should return the loaded list; and loaded flag == true', async done => {
//       try {
//         let list = await readFirst(facade.allSettingsService$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         store.dispatch(new SettingsServiceLoaded([createSettingsService('AAA'), createSettingsService('BBB')]));

//         list = await readFirst(facade.allSettingsService$);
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
