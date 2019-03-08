// TODO: Fix tests

// import { NgModule } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/nx/testing';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule, Store } from '@ngrx/store';

// import { NxModule } from '@nrwl/nx';

// import { CloseoutEffects } from './closeout.effects';
// import { CloseoutFacade } from './closeout.facade';

// import { closeoutQuery } from './closeout.selectors';
// import { LoadAllLaborTotals, AllLaborTotalsLoaded } from './closeout.actions';
// import { CloseoutState, initialCloseoutState, closeoutReducer } from './closeout.reducer';
// import { LaborTotals } from './models/laborTotals';

xdescribe('CloseoutFacade', () => {
  let facade: CloseoutFacade;
  let store: Store<TestSchema>;
  let createCloseout;

// describe('CloseoutFacade', () => {
//   let facade: CloseoutFacade;
//   let store: Store<TestSchema>;
//   let createCloseout;

//   beforeEach(() => {
//     createCloseout = (id: string): LaborTotals => ({
//       id
//     });
//   });

//   describe('used in NgModule', () => {
//     beforeEach(() => {
//       @NgModule({
//         imports: [
//           StoreModule.forFeature('closeout', closeoutReducer, {  initialState: initialCloseoutState  }),
//           EffectsModule.forFeature([CloseoutEffects])
//         ],
//         providers: [CloseoutFacade]
//       })
//       class CustomFeatureModule {}

//       @NgModule({
//         imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
//       })
//       class RootModule {}
//       TestBed.configureTestingModule({ imports: [RootModule] });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    xit('loadAll() should return empty object with loaded == true', async done => {
      try {
        let laborTotals = await readFirst(facade.allLaborTotals$);
        let isLoaded = await readFirst(facade.loadedLaborTotals$);

//     /**
//      * The initially generated facade::loadAll() returns empty array
//      */
//     it('loadAll() should return empty object with loaded == true', async done => {
//       try {
//         let laborTotals = await readFirst(facade.allLaborTotals$);
//         let isLoaded = await readFirst(facade.loadedLaborTotals$);

//         expect(laborTotals).toBeFalsy();
//         expect(isLoaded).toBe(false);

//         facade.loadAllLaborTotals("estimateId");

//         laborTotals = await readFirst(facade.allLaborTotals$);
//         isLoaded = await readFirst(facade.loadedLaborTotals$);

//         expect(laborTotals).toBeTruthy();
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });

//     /**
//      * Use `CloseoutLoaded` to manually submit list for state management
//      */
//     it('allCloseout$ should return the loaded list; and loaded flag == true', async done => {
//       try {
//         let laborTotals = await readFirst(facade.allLaborTotals$);
//         let isLoaded = await readFirst(facade.loadedLaborTotals$);

//         expect(laborTotals).toBeFalsy();
//         expect(isLoaded).toBe(false);

//         store.dispatch(new AllLaborTotalsLoaded(createCloseout('AAA')));

//         laborTotals = await readFirst(facade.allLaborTotals$);
//         isLoaded = await readFirst(facade.loadedLaborTotals$);

//         expect(laborTotals.id).toBe('AAA');
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });
//   });
// });
