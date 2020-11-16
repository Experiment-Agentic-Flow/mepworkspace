// import { provideMockStore } from '@ngrx/store/testing';
// import { TestBed } from '@angular/core/testing';

// import { Observable, of, throwError } from 'rxjs';

// import { EffectsModule } from '@ngrx/effects';
// import { StoreModule } from '@ngrx/store';
// import { provideMockActions } from '@ngrx/effects/testing';

// import { NxModule } from '@nrwl/angular';
// import { DataPersistence } from '@nrwl/angular';
// import { hot, getTestScheduler, cold } from '@nrwl/angular/testing';

// import { SummaryEffects } from './summary.effects';
// import {
//   SummaryLoaded,
//   SummaryLoadError,
//   LoadSummary,
//   SaveSummary,
//   SummarySaveError,
//   ApplyPricingUpdate,
//   ApplyPricingUpdateError,
//   ApplyPricingUpdateSuccess,
//   SaveAndRefreshPage,
//   RequestVendorQuote,
//   RequestVendorQuoteSent,
//   RequestVendorQuoteError
// } from './summary.actions';
// import { SummaryService } from '../services/summary.service';
// import { TakeoffSummary } from '../models/takeoff-summary.model';
// import { PricedItem } from '../models/priced-item.model';
// import { Drawing, DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
// import { TranslocoService } from '@ngneat/transloco';

// import { ToastService } from '@hcworkspace/utils-common';
// import { LogsFacade } from '@hcworkspace/logger';
// import { SummaryFacade } from './summary.facade';


// describe('SummaryEffects', () => {
//   let actions$: Observable<any>;
//   const ERROR_MSG = 'No Error Available';
//   const createDrawings = (id: string, name = '', estimateId = ''): Drawing => (<any>{
//     id: id,
//     name: name,
//     estimateId: estimateId
//   });
//   const initialState = {
//     auth: {
//       authenticated: true,
//       token: {
//         uuid: 'abc',
//         email: 'email',
//         name: 'name'
//       },
//       mcaaAuthDetails: {
//         mcaaToken: undefined,
//         mcaaLinkDate: undefined,
//         mcaaTokenExpired: undefined
//       }
//     },
//     license: {
//       productSku: 'sku'
//     },
//     customer: {
//       customer: {
//         accountId: '123',
//         accountName: 'accname',
//         sku: 'sku'
//       }
//     },
//     summary: {
//       summary: {
//         id: "summary-id",
//         pricedItems: []
//       }
//     },
//     estimates: {
//       estimateList: [<any>{ id: 'id112', status: 'Pending', measurementSystem: 'US' }],
//       selectedId: 'id112'
//     },
//     drawings: {
//       drawingsList: [
//         createDrawings('DRAWING-AAA', '123'),
//         createDrawings('DRAWING-BBB', '456'),
//         createDrawings('DRAWING-CCC', '789')
//       ],
//       selectedId: 'DRAWING-BBB',
//       error: ERROR_MSG,
//       loaded: true
//     }
//   }


//   beforeEach(() => {

//     const summaryService: SummaryService = <any>{
//       getSummaryWithDrawings() { return of() },
//       putSummaryWithDrawings() { return of() },
//       postVendorQuote() { return of() }
//     };

//     const toastServiceStub = <any>{
//       error(message: string) { },
//       success() { }
//     };

//     const translocoServiceStub: TranslocoService = <any>{
//       translate() { },
//       config: {
//         availableLangs: ['en-GB', 'en-US'],
//         defaultLang: 'en-US',
//         reRenderOnLangChange: false
//       },
//       langChanges$: of()
//     };

//     TestBed.configureTestingModule({
//       imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
//       providers: [
//         SummaryEffects,
//         { provide: SummaryService, useFactory: () => summaryService },
//         { provide: ToastService, useFactory: () => toastServiceStub },
//         { provide: DrawingsFacade, useValue: {} },
//         { provide: EstimatesFacade, useValue: {} },
//         { provide: LogsFacade, useValue: { saveLog: () => { } } },
//         { provide: TranslocoService, useFactory: () => translocoServiceStub },
//         provideMockStore({ initialState }),
//         DataPersistence,
//         provideMockActions(() => actions$)]
//     });
//   });

//   describe('loadSummary$', () => {
//     it('should call getSummaryWithDrawings with estimate id provided by getSelectedEstimateId', () => {
//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);
//       const config: StateService = TestBed.inject(StateService);
//       config.selectedEstimateId$ = of('estimate-id');

//       const getSummarySpy = spyOn(summaryService, 'getSummaryWithDrawings');

//       actions$ = hot('-a-|', { a: new LoadSummary() });
//       subject.loadSummary$.subscribe();
//       getTestScheduler().flush();

//       //expect(getSummarySpy).toHaveBeenCalledWith('estimate-id');
//       expect(getSummarySpy).toHaveBeenCalled();
//     });

//     it('should dispatch a SummaryLoaded action and return an observable of SummaryLoaded', () => {
//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);
//       const config: StateService = TestBed.inject(StateService);
//       config.selectedEstimateId$ = of('estimate-id');

//       const pricedItem: PricedItem = <any>{
//         id: 'id'
//       }

//       const summary: TakeoffSummary = {
//         id: '1',
//         materialTotal: 0,
//         totalLaborHours: 0,
//         pricedItems: [pricedItem]
//       };
//       spyOn(summaryService, 'getSummaryWithDrawings').and.returnValue(of(summary));
//       actions$ = hot('-a-|', { a: new LoadSummary() });

//       expect(subject.loadSummary$).toBeObservable(hot('-a-|', { a: new SummaryLoaded(<any>summary) }));
//     });

//     it('should handle errors by returning a SummaryLoadError action and notify the user', () => {
//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);
//       const config: StateService = TestBed.inject(StateService);
//       config.selectedEstimateId$ = of('estimate-id');

//       spyOn(summaryService, 'getSummaryWithDrawings').and.returnValue(throwError('error loading priced items'));


//       actions$ = hot('a', { a: new LoadSummary() });

//       expect(subject.loadSummary$).toBeObservable(
//         hot('a', { a: new SummaryLoadError('error loading priced items') })
//       );

//     });
//   });

//   describe('saveSummary$', () => {
//     it('should call putSummaryWithDrawings with summary from state', () => {
//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);

//       summaryService.putSummaryWithDrawings = jasmine.createSpy('putSummaryWithDrawings');

//       actions$ = hot('-a-|', { a: new SaveSummary() });

//       const result: any[] = [];
//       subject.saveSummary$.subscribe(res => result.push(res));
//       getTestScheduler().flush();
//       expect(summaryService.putSummaryWithDrawings).toHaveBeenCalled();
//     });

//     it('should call putSummary with summary from state and return undefined when the service does not return values', () => {
//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);

//       summaryService.putSummaryWithDrawings = jasmine.createSpy('putSummary').and.returnValue(of(undefined));

//       actions$ = hot('-a-|', { a: new SaveSummary() });

//       const result: any[] = [];
//       subject.saveSummary$.subscribe(res => result.push(res));
//       getTestScheduler().flush();

//       expect(summaryService.putSummaryWithDrawings).toHaveBeenCalled();
//       expect(result.length).toEqual(1);
//       expect(result[0]).toEqual(undefined);
//     });

//     it('should handle errors by returning a SummarySaveError action and notify the user', () => {
//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);
//       const toastServiceStub = TestBed.inject(ToastService);
//       const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => { });

//       const translocoService = TestBed.inject(TranslocoService);
//       const translocoSpy = spyOn(translocoService, 'translate');

//       summaryService.putSummaryWithDrawings = () => throwError('error loading priced items');

//       actions$ = hot('a', { a: new SaveSummary() });

//       expect(subject.saveSummary$).toBeObservable(
//         hot('a', { a: new SummarySaveError('error loading priced items') })
//       );

//       expect(toastSpy).toHaveBeenCalled();
//       expect(translocoSpy).toHaveBeenCalledTimes(1);
//     });
//   });

//   describe('saveSummaryAndRefresh$', () => {
//     it('should call putSummaryWithDrawings with summary from state on SaveAndRefreshPage', () => {
//       actions$ = hot('a', { a: new SaveAndRefreshPage() });

//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);

//       summaryService.putSummaryWithDrawings = jasmine.createSpy('putSummaryWithDrawings');

//       subject.saveSummaryAndRefresh$.subscribe();
//       getTestScheduler().flush();

//       expect(summaryService.putSummaryWithDrawings).toHaveBeenCalled();
//     });

//     it('should handle errors by returning a SummarySaveError action and notify the user on SaveAndRefreshPage', () => {
//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);
//       const toastServiceStub = TestBed.inject(ToastService);
//       const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => { });

//       const translocoService = TestBed.inject(TranslocoService);
//       const translocoSpy = spyOn(translocoService, 'translate');

//       summaryService.putSummaryWithDrawings = () => throwError('error loading priced items');

//       actions$ = hot('a', { a: new SaveAndRefreshPage() });

//       expect(subject.saveSummaryAndRefresh$).toBeObservable(
//         hot('a', { a: new SummarySaveError('error loading priced items') })
//       );

//       expect(toastSpy).toHaveBeenCalled();
//       expect(translocoSpy).toHaveBeenCalledTimes(1);
//     });
//   });

//   describe('applyPricingUpdate$', () => {

//     it('should dispatch a LoadSummary action after pricing update was successfull', () => {

//       const applicationState: StateService = TestBed.inject(StateService);
//       applicationState.selectedEstimateId$ = of('estimate-id');

//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       summaryService.applyPricingUpdate = () => of(true);

//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);

//       actions$ = hot('-a', { a: new ApplyPricingUpdate() });
//       expect(subject.applyPricingUpdate$).toBeObservable(hot('-(ab)', { a: new ApplyPricingUpdateSuccess('estimate-id'), b: new LoadSummary() }));
//     });

//     it('should disptach an ApplyPricingUpdateError action', () => {

//       const applicationState: StateService = TestBed.inject(StateService);
//       applicationState.selectedEstimateId$ = of('estimate-id');

//       const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
//       logsFacade.saveLog = jasmine.createSpy('saveLog');

//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       summaryService.applyPricingUpdate = () => throwError('error applying price update');

//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);
//       actions$ = hot('a', { a: new ApplyPricingUpdate() });

//       expect(subject.applyPricingUpdate$).toBeObservable(
//         hot('a', { a: new ApplyPricingUpdateError('error applying price update') })
//       );

//       expect(logsFacade.saveLog).toHaveBeenCalled();
//     });
//   });

//   describe('vendorQuoteRequest$', () => {
//     it('should call postVendorQuote on RequestVendorQuote and return RequestVendorQuoteSent action when the service returns values', () => {
//       actions$ = hot('a', { a: new RequestVendorQuote(<any>{}) });

//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);

//       const requestQuoteSpy = spyOn(summaryService, 'postVendorQuote').and.returnValue(of(<any>{}));

//       const result: any[] = [];
//       subject.vendorQuoteRequest$.subscribe(res => result.push(res));
//       getTestScheduler().flush();

//       expect(result.length).toEqual(1);
//       expect(result[0]).toEqual(new RequestVendorQuoteSent(<any>{}));
//       expect(requestQuoteSpy).toHaveBeenCalled();
//     });

//     it('should call postVendorQuote on RequestVendorQuote and return undefined data when the service does not return values', () => {
//       actions$ = hot('a', { a: new RequestVendorQuote(<any>{}) });

//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);

//       const requestQuoteSpy = spyOn(summaryService, 'postVendorQuote').and.returnValue(of(undefined));

//       const result: any[] = [];
//       subject.vendorQuoteRequest$.subscribe(res => result.push(res));
//       getTestScheduler().flush();

//       expect(result.length).toEqual(1);
//       expect(result[0]).toBeUndefined();
//       expect(requestQuoteSpy).toHaveBeenCalled();
//     });

//     it('should handle errors by returning a RequestVendorQuoteError action and notify the user on RequestVendorQuote', () => {
//       actions$ = hot('a', { a: new RequestVendorQuote(<any>{}) });

//       const summaryService: SummaryService = TestBed.inject(SummaryService);
//       const subject: SummaryEffects = TestBed.inject(SummaryEffects);

//       spyOn(summaryService, 'postVendorQuote').and.returnValue(cold('#', {}, 'error!'));

//       expect(subject.vendorQuoteRequest$).toBeObservable(hot('a', { a: new RequestVendorQuoteError('error!') }));
//     });
//   });
// });


