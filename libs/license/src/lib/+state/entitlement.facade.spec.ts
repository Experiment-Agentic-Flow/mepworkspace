// import { NgModule } from '@angular/core';
// import { TestBed } from '@angular/core/testing';
// import { readFirst } from '@nrwl/nx/testing';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule, Store } from '@ngrx/store';
// import { of } from 'rxjs';
// import { NxModule } from '@nrwl/nx';

// import { EntitlementEffects } from './entitlement.effects';
// import { EntitlementFacade } from './entitlement.facade';

// import { entitlementQuery } from './entitlement.selectors';
// import { LoadEntitlement, EntitlementLoaded } from './entitlement.actions';
// import {
//   EntitlementState,
//   initialState,
//   entitlementReducer
// } from './entitlement.reducer';
// import { RestLicenseService, Entitlement } from '@hcworkspace/persist';

// interface TestSchema {
//   entitlement: EntitlementState;
// }

// describe('EntitlementFacade', () => {
//   let facade: EntitlementFacade;
//   let store: Store<TestSchema>;
//   let createEntitlement;
//   const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', ['getEntitlements']);
//   mockRestLicenseService.getEntitlements.and.returnValue( of( [] ));
//   beforeEach(() => {
//     createEntitlement = (id: string, name = '', sku: '', expiresDate: '', startDate: ''): Entitlement => ({
//       id,
//       name: name || `name-${id}`,
//       sku,
//       expiresDate,
//       startDate
//     });
//   });

//   describe('used in NgModule', () => {
//     beforeEach(() => {
//       @NgModule({
//         imports: [
//           StoreModule.forFeature('entitlement', entitlementReducer, {
//             //initialStateEntitlement
//           }),
//           EffectsModule.forFeature([EntitlementEffects])
//         ],
//         providers: [EntitlementFacade]
//       })
//       class CustomFeatureModule {}

//       @NgModule({
//         imports: [
//           NxModule.forRoot(),
//           StoreModule.forRoot({}),
//           EffectsModule.forRoot([]),
//           CustomFeatureModule
//         ],
//         providers: [
//           {provide: RestLicenseService, useValue: mockRestLicenseService}
//         ]
//       })
//       class RootModule {}
//       TestBed.configureTestingModule({ imports: [RootModule] });

//       store = TestBed.get(Store);
//       facade = TestBed.get(EntitlementFacade);
//     });

//     /**
//      * The initially generated facade::loadAll() returns empty array
//      */
//     it('loadAll() should return empty list with loaded == true', async done => {
//       try {
//         let list = await readFirst(facade.allEntitlement$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         facade.loadAll('abc');

//         list = await readFirst(facade.allEntitlement$);
//         isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(true);

//         done();
//       } catch (err) {
//         done.fail(err);
//       }
//     });

//     /**
//      * Use `EntitlementLoaded` to manually submit list for state management
//      */
//     it('allEntitlement$ should return the loaded list; and loaded flag == true', async done => {
//       try {
//         let list = await readFirst(facade.allEntitlement$);
//         let isLoaded = await readFirst(facade.loaded$);

//         expect(list.length).toBe(0);
//         expect(isLoaded).toBe(false);

//         store.dispatch(
//           new EntitlementLoaded([
//             createEntitlement('AAA'),
//             createEntitlement('BBB')
//           ])
//         );

//         list = await readFirst(facade.allEntitlement$);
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
