// import { NgModule } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/angular/testing';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule, Store } from '@ngrx/store';

// import { NxModule } from '@nrwl/angular';

// import { UnitsEffects } from './units.effects';
// import { UnitsFacade } from './units.facade';

// import { unitsQuery } from './units.selectors';
// import { LoadUnits, UnitsLoaded } from './units.actions';
// import { UnitsState, initialStateUnits, unitsReducer } from './units.reducer';
// import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';


// interface TestSchema {
//   units: UnitsState;
// }

// xdescribe('UnitsFacade', () => {
//   let facade: UnitsFacade;
//   let store: Store<TestSchema>;
//   let createUnits;

//   beforeEach(() => {
//     createUnits = (id: string,unit='',name : string , aliases: string,unitSystemId: string,unitTypeId: number ): UnitDto => ({
//       id,
//       // name: name || `name-${id}`,
//        unit,
       
//        name,
//        aliases,
//        unitSystemId,
//        unitTypeId
//     });
//   });

//   describe('used in NgModule', () => {
//     beforeEach(() => {
//       @NgModule({
//         imports: [StoreModule.forFeature('units', unitsReducer, { initialState: initialStateUnits }), EffectsModule.forFeature([UnitsEffects])],
//         providers: [UnitsFacade]
//       })
//       class CustomFeatureModule {}

//       @NgModule({
//         imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
//       })
//       class RootModule {}
//       TestBed.configureTestingModule({ imports: [RootModule] });

//       store = TestBed.get(Store);
//       facade = TestBed.get(UnitsFacade);
//     });

//     /**
//      * The initially generated facade::loadAll() returns empty array
//      */
//     it('loadAll() should return empty list with loaded == true', async done => {
//       try {
//         let list = await readFirst(facade.allUnits$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.loadAll();

//         list = await readFirst(facade.allUnits$);
//         isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });

//     /**
//      * Use `UnitsLoaded` to manually submit list for state management
//      */
//     it('allUnits$ should return the loaded list; and loaded flag == true', async done => {
//       try {
//         let list = await readFirst(facade.allUnits$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         store.dispatch(new UnitsLoaded([createUnits('AAA'), createUnits('BBB')]));

//         list = await readFirst(facade.allUnits$);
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
