import { empty } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { TestBed, async } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, getTestScheduler, cold } from '@nrwl/nx/testing';

import { SummaryEffects } from './summary.effects';
import {
  SummaryLoaded,
  SummaryLoadError,
  LoadSummary,
  SaveSummary,
  SummarySaved,
  SummarySaveError,
  ApplyPricingUpdate,
  ApplyPricingUpdateError,
  ApplyPricingUpdateSuccess,
  ApplyPricingUpdateWithPayload
} from './summary.actions';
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


  const initialState = {
    auth: {
        authenticated: true,
        token: {
            uuid: 'abc',
            email: 'email',
            name: 'name'
        },
        mcaaAuthDetails: {
            mcaaToken: undefined,
            mcaaLinkDate: undefined,
            mcaaTokenExpired: undefined
        }
    },
    license: {
        productSku: 'sku'
    },
    customer: {
        accountId: '123',
        accountName: 'accname',
        sku: 'sku'
    }
}

  beforeEach(() => {

    const summaryService: SummaryService = <any>{
      getSummary() { return of() },
      putSummary() { return of() },
      applyPricingUpdatesForLuckinsItems() { return of() }
    };

    const toastServiceStub = <any>{
      error(message: string) { }
    }

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        SummaryEffects,
        { provide: SummaryService, useFactory: () => summaryService },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useValue: {} },
        { provide: LogsFacade, useValue: { saveLog: () => { } } },
        provideMockStore({ initialState }),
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

      const pricedItem: PricedItem = <any>{
        id: 'id'
      }

      const summary: TakeoffSummary = {
        id: '1',
        pricedItems: [pricedItem]
      };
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

  describe('applyPricingUpdateWithPayload$', () =>{
    it('should return ApplyPricingUpdateSuccess and LoadSummary actions', () => {
      actions$ = of(new ApplyPricingUpdateWithPayload(<any>{}));

      const applicationState: StateService = TestBed.get(StateService);
      applicationState.selectedEstimateId$ = of('estimate-id');

      const summaryService: SummaryService = TestBed.get(SummaryService);
      spyOn(summaryService, 'applyPricingUpdatesForLuckinsItems').and.returnValue(of(true));

      const subject: SummaryEffects = TestBed.get(SummaryEffects);

      let resultActions: any[] = [];
      subject.applyPricingUpdateWithPayload$.subscribe(result => (resultActions.push(result)));

      expect(resultActions.length).toEqual(2);
      expect(resultActions[0]).toEqual( new ApplyPricingUpdateSuccess('estimate-id') );
      expect(resultActions[1]).toEqual( new LoadSummary() );
    });

    it('should emit a ApplyPricingUpdateError when an error occurs', () => {

      actions$ = hot('a', { a: new ApplyPricingUpdateWithPayload(<any>{}) });

      const applicationState: StateService = TestBed.get(StateService);
      applicationState.selectedEstimateId$ = of('estimate-id');

      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      logsFacade.saveLog = jasmine.createSpy('saveLog');

      const summaryService: SummaryService = TestBed.get(SummaryService);
      spyOn(summaryService, 'applyPricingUpdatesForLuckinsItems').and.returnValue(cold('#', {}, 'error!'));

      const subject: SummaryEffects = TestBed.get(SummaryEffects);

      expect(subject.applyPricingUpdateWithPayload$).toBeObservable(hot('a', { a: new ApplyPricingUpdateError('error!') }));
    });
  });
});


