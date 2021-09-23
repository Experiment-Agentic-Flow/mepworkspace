// import { NgModule } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/angular/testing';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule, Store } from '@ngrx/store';

// import { NxModule } from '@nrwl/angular';

// import { OrchestrationEntity } from './orchestration.models';
// import { OrchestrationEffects } from './orchestration.effects';
// import { OrchestrationFacade } from './orchestration.facade';

// import * as OrchestrationSelectors from './orchestration.selectors';
// import * as OrchestrationActions from './orchestration.actions';
// import { ORCHESTRATION_FEATURE_KEY, State, initialState, reducer } from './orchestration.reducer';

// interface TestSchema {
//   orchestration: State;
// }

// describe('OrchestrationFacade', () => {
//   let facade: OrchestrationFacade;
//   let store: Store<TestSchema>;
//   const createOrchestrationEntity = (id: string, name = '') =>
//     ({
//       id,
//       name: name || `name-${id}`,
//     } as OrchestrationEntity);

//   beforeEach(() => {});

//   describe('used in NgModule', () => {
//     beforeEach(() => {
//       @NgModule({
//         imports: [
//           StoreModule.forFeature(ORCHESTRATION_FEATURE_KEY, reducer),
//           EffectsModule.forFeature([OrchestrationEffects]),
//         ],
//         providers: [OrchestrationFacade],
//       })
//       class CustomFeatureModule {}

//       @NgModule({
//         imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
//       })
//       class RootModule {}
//       TestBed.configureTestingModule({ imports: [RootModule] });

//       store = TestBed.get(Store);
//       facade = TestBed.get(OrchestrationFacade);
//     });

//     /**
//      * The initially generated facade::loadAll() returns empty array
//      */
//     it('loadAll() should return empty list with loaded == true', async (done) => {
//       try {
//         let list = await readFirst(facade.allOrchestration$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.dispatch(OrchestrationActions.loadOrchestration());

//         list = await readFirst(facade.allOrchestration$);
//         isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });

//     /**
//      * Use `loadOrchestrationSuccess` to manually update list
//      */
//     it('allOrchestration$ should return the loaded list; and loaded flag == true', async (done) => {
//       try {
//         let list = await readFirst(facade.allOrchestration$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.dispatch(
//           OrchestrationActions.loadOrchestrationSuccess({
//             orchestration: [createOrchestrationEntity('AAA'), createOrchestrationEntity('BBB')],
//           })
//         );

//         list = await readFirst(facade.allOrchestration$);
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
