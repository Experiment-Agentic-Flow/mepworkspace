// import { NgModule } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/nx/testing';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule, Store } from '@ngrx/store';

// import { NxModule } from '@nrwl/nx';

// import { CosttypesettingsEffects } from './costtypesettings.effects';
// import { CosttypesettingsFacade } from './costtypesettings.facade';

// import { costtypesettingsQuery } from './costtypesettings.selectors';
// import { LoadCosttypesettings, CosttypesettingsLoaded } from './costtypesettings.actions';
// import { CosttypesettingsState, CosttypeSettings, initialCosttypeSettingsState, costtypesettingsReducer } from './costtypesettings.reducer';

// interface TestSchema {
//   costtypesettings: CosttypesettingsState;
// }

// describe('CosttypesettingsFacade', () => {
//   let facade: CosttypesettingsFacade;
//   let store: Store<TestSchema>;
//   let createCosttypesettings;

//   beforeEach(() => {
//     createCosttypesettings = (id: string, name = ''): CosttypeSettings => ({
//       id,
//       name: name || `name-${id}`
//     });
//   });

//   describe('used in NgModule', () => {
//     beforeEach(() => {
//       @NgModule({
//         imports: [
//           StoreModule.forFeature('costtypesettings', costtypesettingsReducer, { initialState: initialCosttypeSettingsState }),
//           EffectsModule.forFeature([CosttypesettingsEffects])
//         ],
//         providers: [CosttypesettingsFacade]
//       })
//       class CustomFeatureModule {}

//       @NgModule({
//         imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
//       })
//       class RootModule {}
//       TestBed.configureTestingModule({ imports: [RootModule] });

//       store = TestBed.get(Store);
//       facade = TestBed.get(CosttypesettingsFacade);
//     });

//     /**
//      * The initially generated facade::loadAll() returns empty array
//      */
//     it('loadAll() should return empty list with loaded == true', async done => {
//       try {
//         let list = await readFirst(facade.allCosttypesettings$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.loadAll();

//         list = await readFirst(facade.allCosttypesettings$);
//         isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });

//     /**
//      * Use `CosttypesettingsLoaded` to manually submit list for state management
//      */
//     it('allCosttypesettings$ should return the loaded list; and loaded flag == true', async done => {
//       try {
//         let list = await readFirst(facade.allCosttypesettings$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         store.dispatch(new CosttypesettingsLoaded([createCosttypesettings('AAA'), createCosttypesettings('BBB')]));

//         list = await readFirst(facade.allCosttypesettings$);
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
