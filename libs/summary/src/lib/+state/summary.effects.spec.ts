import { TestBed, async } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, getTestScheduler } from '@nrwl/nx/testing';

import { SummaryEffects } from './summary.effects';
import { SummaryLoaded, SummaryLoadError, LoadSummary, SaveSummary, SummarySaved, SummarySaveError, ApplyPricingUpdate, ApplyPricingUpdateError, ApplyPricingUpdateSuccess } from './summary.actions';
import { SummaryService } from '../services/summary.service';
import { ToastService } from '@hcworkspace/utils-common';
import { LogsFacade } from '@hcworkspace/logger';
import { SummaryConfig } from '../config/summary.config';
import { StateService } from '../application-services/state.service';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { PricedItem } from '../models/priced-item.model';
import { QuotedItem } from '../models/quoted-item.model';

describe('SummaryEffects', () => {
  let actions$: Observable<any>;


  beforeEach(() => {

    const summaryService: SummaryService = <any>{
      getSummary() { return of() }
    };

    const toastServiceStub = <any>{
      error(message:string) { }
    }

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        SummaryEffects,
        { provide: SummaryService, useFactory: () => summaryService },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useValue: {}},
        { provide: LogsFacade, useValue: { saveLog: ()=>{}} },
        DataPersistence,
        provideMockActions(() => actions$)]
    });


  });

  describe('loadSummary$', () => {
    it('should call getSummary with estimate id provided by getSelectedEstimateId', () => {
      const summaryService: SummaryService = TestBed.get(SummaryService);
      const subject: SummaryEffects = TestBed.get(SummaryEffects);
      const config: StateService = TestBed.get(StateService);
      config.selectedEstimateId$ = of('estimate-id');
      const getSummarySpy = spyOn(summaryService, 'getSummary');

      actions$ = hot('-a-|', { a: new LoadSummary() });
      subject.loadSummary$.subscribe();
      getTestScheduler().flush();

      expect(getSummarySpy).toHaveBeenCalledWith('estimate-id');
    });

    it('should dispatch a SummaryLoaded action and return an observable of SummaryLoaded', () => {
      const summaryService: SummaryService = TestBed.get(SummaryService);
      const subject: SummaryEffects = TestBed.get(SummaryEffects);
      const config: StateService = TestBed.get(StateService);
      config.selectedEstimateId$ = of('estimate-id');

      const pricedItem: PricedItem = {
        id: 'id',
        fittingId: 'fittingid',
        system: 'string',
        material: 'string',
        materialImage: 'string',
        itemDescription: 'string',
        itemType: 'string',
        manufacturer: 'string',
        size: 'string',
        quantity: 1,
        quantityUnit: 'string',
        price: 1,
        priceUnit: 'string',
        discountMultiplier: 1,
        discountMultiplierManuallyChanged: false,
        netPrice: 1,
        netPriceManuallyChanged: false,
        laborHours: 1,
        laborHoursManuallyChanged: false,
        laborFactor: 1,
        subProductName : 'default',
        drawingName: 'string'
      }

      const quotedItem: QuotedItem ={
        id: 'string',
        category: 'string',
        name: 'string',
        quantity: 1
      }

      const summary: TakeoffSummary = {
        id: '1',
        pricedItems: [pricedItem],
        quotedItems: [quotedItem]};
      spyOn(summaryService, 'getSummary').and.returnValue(of(summary));
      actions$ = hot('-a-|', { a: new LoadSummary() });

      expect(subject.loadSummary$).toBeObservable(hot('-a-|', { a: new SummaryLoaded(<any>summary) }));
    });

    it('should handle errors by returning a SummaryLoadError action and notify the user', () => {
      const summaryService: SummaryService = TestBed.get(SummaryService);
      const subject: SummaryEffects = TestBed.get(SummaryEffects);
      const config: StateService = TestBed.get(StateService);
      config.selectedEstimateId$ = of('estimate-id');

      spyOn(summaryService, 'getSummary').and.returnValue(throwError('error loading priced items'));


      actions$ = hot('a', { a: new LoadSummary() });

      expect(subject.loadSummary$).toBeObservable(
        hot('a', { a: new SummaryLoadError('error loading priced items') })
      );

    });
  });

  describe('saveSummary$', () => {
    it('should call putSummary with summary', () => {
      const summaryService: SummaryService = TestBed.get(SummaryService);
      const subject: SummaryEffects = TestBed.get(SummaryEffects);

      summaryService.putSummary = jasmine.createSpy('putSummary');

      actions$ = hot('-a-|', { a: new SaveSummary(<any>{ id: 'summary-id' }) });
      subject.saveSummary$.subscribe();
      getTestScheduler().flush();

      expect(summaryService.putSummary).toHaveBeenCalledWith({ id: 'summary-id' });
    });

    it('should return an observable of SummarySaved', () => {
      const summaryService: SummaryService = TestBed.get(SummaryService);
      const subject: SummaryEffects = TestBed.get(SummaryEffects);

      summaryService.putSummary = () => of(undefined);
      actions$ = hot('-a-|', { a: new SaveSummary(<any>{}) });

      expect(subject.saveSummary$).toBeObservable(hot('-a-|', { a: new SummarySaved() }));
    });

    it('should handle errors by returning a SummarySaveError action and notify the user', () => {
      const summaryService: SummaryService = TestBed.get(SummaryService);
      const subject: SummaryEffects = TestBed.get(SummaryEffects);
      const toastServiceStub = TestBed.get(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => console.log("fake toast"));

      summaryService.putSummary = () => throwError('error loading priced items');

      actions$ = hot('a', { a: new SaveSummary(<any>{}) });

      expect(subject.saveSummary$).toBeObservable(
        hot('a', { a: new SummarySaveError('error loading priced items') })
      );

      expect(toastSpy).toHaveBeenCalled();

    });
  });

  describe('applyPricingUpdate$', () => {

    it('should dispatch a LoadSummary action after pricing update was successfull', () => {

      const applicationState: StateService = TestBed.get(StateService);
      applicationState.selectedEstimateId$ = of('estimate-id');

      const summaryService: SummaryService = TestBed.get(SummaryService);
      summaryService.applyPricingUpdate = () => of(true);

      const subject: SummaryEffects = TestBed.get(SummaryEffects);

      actions$ = hot('-a', { a: new ApplyPricingUpdate() });
      expect(subject.applyPricingUpdate$).toBeObservable(hot('-(ab)', { a: new ApplyPricingUpdateSuccess('estimate-id'), b: new LoadSummary() }));
    });

    it('should disptach an ApplyPricingUpdateError action', () => {

      const applicationState: StateService = TestBed.get(StateService);
      applicationState.selectedEstimateId$ = of('estimate-id');

      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      logsFacade.saveLog = jasmine.createSpy('saveLog');

      const summaryService: SummaryService = TestBed.get(SummaryService);
      summaryService.applyPricingUpdate = () => throwError('error applying price update');

      const subject: SummaryEffects = TestBed.get(SummaryEffects);
      actions$ = hot('a', { a: new ApplyPricingUpdate() });

      expect(subject.applyPricingUpdate$).toBeObservable(
        hot('a', { a: new ApplyPricingUpdateError('error applying price update') })
      );

      expect(logsFacade.saveLog).toHaveBeenCalled();
    });
  });
});


