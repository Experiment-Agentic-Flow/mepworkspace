/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
// import { StoreModule, Action } from '@ngrx/store';
// import { TestBed } from '@angular/core/testing';
// import { Observable, of } from 'rxjs';
// import { EffectsModule } from '@ngrx/effects';
// import { ESEffects } from './es-shell.effects';
// import { Manufacturer } from 'libs/shared/data-access-msds/src/lib/models/manufacturer';
// import { DataAccessMsdsService } from 'libs/shared/data-access-msds/src/lib/service/data-access-msds.service';
// import {
//   changeDiscipline,
//   loadManufacturersSuccess,
//   changeFitting,
//   LoadFail
// } from './es-shell.actions';
// import { provideMockActions } from '@ngrx/effects/testing';
// import { UtilsService } from 'libs/es/util/src/lib/utils-service';
// import { hot } from '@nrwl/nx/testing';
// import { NxModule, DataPersistence } from '@nrwl/nx';

// describe('ES-ShellEffects', () => {
//   let actions: Observable<Action>;
//   let effects: ESEffects;

//   const mockGetManufacturersAndProductLines = jasmine.createSpyObj(
//     'DataAccessMsdsService',
//     ['getManufacturersAndProductLines']
//   );
//   mockGetManufacturersAndProductLines.getManufacturersAndProductLines.and.returnValue(
//     of([])
//   );

//   //   beforeAll(() => {
//   //     addMatchers();
//   //   });

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [
//         NxModule.forRoot(),
//         StoreModule.forRoot({}),
//         EffectsModule.forRoot([])
//       ],
//       providers: [
//         UtilsService,
//         ESEffects,
//         DataPersistence,
//         {
//           provide: DataAccessMsdsService,
//           useValue: mockGetManufacturersAndProductLines
//         },
//         provideMockActions(() => actions)
//       ]
//     });

//     // initTestScheduler();

//     effects = TestBed.get(ESEffects);
//   });

//   //   afterEach(() => {
//   //     getTestScheduler().flush();
//   //     resetTestScheduler();
//   //   });

//   //describe('loadManufacturers', () => {
//     // it('change fitting', () => {
//     //   actions = hot('a', { a: changeFitting({ newFitting: 'bend' }) });
//     //   expect(effects.loadManufacturers$).toBeObservable(
//     //     hot('a', {
//     //       a: loadManufacturersSuccess({ manufacturers: [] })
//     //       //          b: LoadFail({ newError: '' })
//     //     })
//     //   );

//       //   actions$ = hot('-a-|', { a: changeDiscipline });
//       //   actions$ = of({
//       //     type: '[Filters] ChangeDiscipline',
//       //     newDiscipline: 'test'
//       //   });
//       //   expect(effects.loadManufacturers$).toHaveBeenCalled();
//       //   actions$ = of({ type: '[Filters] ChangeFitting' });
//       //   customersServiceSpy.getAllCustomers.and.returnValue(of([...]));
//       //   effects.getAll$.subscribe(action => {
//       //     expect(action).toEqual({
//       //       type: 'GET CUSTOMERS SUCCESS',
//       //       customers: [...],
//       //     });
//       //   });
//       //   const result = TestBed.get(actions.loadSelectablePropertiesHeaderSuccess);
//       //   const spy = spyOn(result, 'logout').and.callFake(() => of(true));
//       //   const result = effects.authLogout$;
//       //   // expect(spy).toHaveBeenCalled();
//     //});
//   });
// });
