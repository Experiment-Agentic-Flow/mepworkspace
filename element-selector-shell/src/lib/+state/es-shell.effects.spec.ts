// // Copyright (c) Trimble Inc. All rights reserved.
// import { TestBed } from '@angular/core/testing';
// import { ESEffects } from './es-shell.effects';
// import { Observable } from 'rxjs';
// import { provideMockActions } from '@ngrx/effects/testing';
// // import { DataPersistence } from '@nrwl/nx';
// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule } from '@ngrx/store';
// import { HttpClientTestingModule } from '@angular/common/http/testing';

// fdescribe('ES-ShellEffects', () => {
//   let actions$: Observable<any>;
//   let subject: ESEffects;

//   beforeEach(() => {
//     const scalesServiceStub = <any>{
//       getScalesForTenant() {}
//     };

//     const drawingsServiceStub = <any>{
//       getDrawingsForEstimate(id: string) {},
//       convertDrawing() {},
//       deleteDrawing(drawingId: string) {},
//       updateDrawingName() {},
//       updateDrawingOrder() {}
//     };

//     const toastServiceStub = <any>{
//       error(message: string) {}
//     };

//     const drawingsConfig = <any>{
//       estimateIdSelector() {
//         return 'estimate-id';
//       }
//     };

//     TestBed.configureTestingModule({
//       imports: [
//         HttpClientTestingModule,
//         // NxModule.forRoot(),
//         StoreModule.forRoot({}),
//         EffectsModule.forRoot([])
//       ],
//       providers: [
//         ESEffects,
//         // DataPersistence,
//         // { provide: DrawingsConfig, useValue: {} },
//         // { provide: DrawingsService, useFactory: () => drawingsServiceStub },
//         // { provide: ScalesService, useFactory: () => scalesServiceStub },
//         // { provide: DrawingsConfig, useFactory: () => drawingsConfig },
//         // { provide: ToastService, useFactory: () => toastServiceStub },
//         provideMockActions(() => actions$)
//       ]
//     });

//     subject = TestBed.get(ESEffects);
//   });

//   // describe('loadManufacturers$', () => {
//   //   it('should return a drawings loaded action with a payload of drawings for the specified id', () => {
//   //     actions$ = hot('a', { a: new LoadDrawings() });

//   //     const drawingsServiceStub = TestBed.get(DrawingsService);
//   //     spyOn(drawingsServiceStub, 'getDrawingsForEstimate').and.callFake(() =>
//   //       of(['A', 'B'])
//   //     );

//   //     expect(subject.loadDrawings$).toBeObservable(
//   //       hot('a', { a: new DrawingsLoaded(<any>['A', 'B']) })
//   //     );
//   //   });
//   // });
// });
