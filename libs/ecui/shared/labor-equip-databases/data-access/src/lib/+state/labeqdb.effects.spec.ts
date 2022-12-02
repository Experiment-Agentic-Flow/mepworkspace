import { TestBed, async } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { LabEqDbsEffects } from './labeqdb.effects';

import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import * as LabEqActions from './labeqdb.actions';
import { DatabaseService } from '../services/databases.service';
import { LabEqTradeService } from '../services/labeqtrade.service';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrewService } from '../services/crew.service';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';

describe(LabEqDbsEffects.name, () => {
  let actions: Observable<any>;
  let effects: LabEqDbsEffects;

  beforeEach(() => {

    const databaseServiceStub: DatabaseService = <any>{
      getRateTableDbs() { },
      createRateTableDb() { },
      updateRateTableDb() { },
      deleteRateTableDb() { }
    };
    const tradeServiceStub: LabEqTradeService = <any>{
      getDbTrades() { },
      createTrade() { },
      updateTrade() { },
      deleteTrade() { }
    };

    const crewServiceStub: CrewService = <any>{
      getLabEqDbCrews() { },
      createLabEqCrew() { },
      updateLabEqCrew() { },
      deleteLabEqCrewByID() { },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LabEqDbsEffects,
        provideMockActions(() => actions),
        { provide: DatabaseService, useFactory: () => databaseServiceStub },
        { provide: LabEqTradeService, useFactory: () => tradeServiceStub },
        { provide: CrewService, useFactory: () => crewServiceStub },
      ],
    });
    effects = TestBed.inject(LabEqDbsEffects);
  });

  describe('loadLabEqDbs$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      spyOn(serviceStub, 'getRateTableDbs').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadLabEqDbs() });
      expect(effects.loadLabEqDbs$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbsLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving labeqdb', () => {
      actions = hot('a', { a: LabEqActions.LoadLabEqDbs() });

      const serviceStub = TestBed.inject(DatabaseService);
      spyOn(serviceStub, 'getRateTableDbs').and.returnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.loadLabEqDbs$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbsLoadError.type));
    });
  });

  describe('createLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      spyOn(serviceStub, 'createRateTableDb').and.returnValue(of(LabEqDb));

      actions = hot('-a-|', { a: LabEqActions.CreateLabEqDb({ payload: LabEqDb }) });
      expect(effects.createLabEqDb$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbCreated({ payload: LabEqDb }) }));
    });


    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      spyOn(serviceStub, 'createRateTableDb').and.returnValue(throwError('test-error'));

      actions = hot('-a-|', { a: LabEqActions.CreateLabEqDb({ payload: LabEqDb }) });
      effects.createLabEqDb$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbCreateError.type));;
    });
  });

  describe('updateLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      spyOn(serviceStub, 'updateRateTableDb').and.returnValue(of(LabEqDb));

      actions = hot('-a-|', { a: LabEqActions.LabEqDbUpdate({ payload: LabEqDb }) });
      expect(effects.updateLabEqDb$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbUpdated({ payload: LabEqDb }) }));
    });

    it('should emit an appropriate action error', () => {
      const LabEqDb = new LabEqDbDto();
      actions = hot('a', { a: LabEqActions.LabEqDbUpdate({ payload: LabEqDb }) });
      const serviceStub = TestBed.inject(DatabaseService);
      spyOn(serviceStub, 'updateRateTableDb').and.returnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.updateLabEqDb$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbUpdateError.type));
    });
  });

  describe('deleteLabEqDb$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.LabEqDbDelete({ id: 'drawing-id' }) });

      const serviceStub = TestBed.inject(DatabaseService);
      const serviceStubSpy = spyOn(serviceStub, 'deleteRateTableDb').and.returnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteLabEqDb$.subscribe();
      getTestScheduler().flush();

      expect(serviceStubSpy).toHaveBeenCalledWith('drawing-id');

    });

    it('should emit a LabEqDbDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.LabEqDbDelete({ id: 'drawing-id' }) });

      const serviceStub = TestBed.inject(DatabaseService);
      spyOn(serviceStub, 'deleteRateTableDb').and.returnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteLabEqDb$).toBeObservable(hot('a', { a: LabEqActions.LabEqDbDeleted({ id: 'drawing-id' }) }));
    });

    it('should call the toast service on failure', () => {
      actions = hot('a', { a: LabEqActions.LabEqDbDelete({ id: 'drawing-id' }) });

      const serviceStub = TestBed.inject(DatabaseService);
      spyOn(serviceStub, 'deleteRateTableDb').and.returnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.deleteLabEqDb$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbDeleteError.type));
    });

  });

  describe('loadTrades$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      spyOn(serviceStub, 'getDbTrades').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadTrades({payload:'DBID'}) });
      expect(effects.loadTrades$).toBeObservable(hot('-a-|', { a: LabEqActions.TradesLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving trade', () => {
      actions = hot('a', { a: LabEqActions.LoadTrades({payload:'DBID'}) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      spyOn(serviceStub, 'getDbTrades').and.returnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.loadTrades$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradesLoadError.type));
    });
  });

  describe('createTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      const LabEqTrade = new LabEqTradeDto();
      spyOn(serviceStub, 'createTrade').and.returnValue(of(LabEqTrade));

      actions = hot('-a-|', { a: LabEqActions.CreateTrade({ payload: LabEqTrade }) });
      expect(effects.createTrade$).toBeObservable(hot('-a-|', { a: LabEqActions.TradeCreated({ payload: LabEqTrade }) }));
    });


    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      const LabEqTrade = new LabEqTradeDto();
      spyOn(serviceStub, 'createTrade').and.returnValue(throwError('test-error'));

      actions = hot('-a-|', { a: LabEqActions.CreateTrade({ payload: LabEqTrade }) });
      effects.createTrade$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradeCreateError.type));;
    });
  });

  describe('updateTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      const LabEqTrade = new LabEqTradeDto();
      spyOn(serviceStub, 'updateTrade').and.returnValue(of(LabEqTrade));

      actions = hot('-a-|', { a: LabEqActions.TradeUpdate({ payload: LabEqTrade }) });
      expect(effects.updateTrade$).toBeObservable(hot('-a-|', { a: LabEqActions.TradeUpdated({ payload: LabEqTrade }) }));
    });

    it('should emit an appropriate action error', () => {
      const LabEqTrade = new LabEqTradeDto();
      actions = hot('a', { a: LabEqActions.TradeUpdate({ payload: LabEqTrade }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      spyOn(serviceStub, 'updateTrade').and.returnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.updateTrade$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradeUpdateError.type));
    });
  });

  describe('deleteTrade$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.TradeDelete({ id: 'TradeId' }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      const serviceStubSpy = spyOn(serviceStub, 'deleteTrade').and.returnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteTrade$.subscribe();
      getTestScheduler().flush();

      expect(serviceStubSpy).toHaveBeenCalledWith('TradeId');

    });

    it('should emit a TradeDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.TradeDelete({ id: 'TradeId' }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      spyOn(serviceStub, 'deleteTrade').and.returnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteTrade$).toBeObservable(hot('a', { a: LabEqActions.TradeDeleted({ id: 'TradeId' }) }));
    });

    it('should emit a TradeDeleteError action on failure', () => {
      actions = hot('a', { a: LabEqActions.TradeDelete({ id: 'trade-id' }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      spyOn(serviceStub, 'deleteTrade').and.returnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.deleteTrade$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradeDeleteError.type));
    });

  });

  describe('loadTrades$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'getLabEqDbCrews').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadLabEqCrews({ payload: 'DBID' }) });
      expect(effects.loadLabEqCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqCrewLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving crew', () => {
      actions = hot('a', { a: LabEqActions.LoadLabEqCrews({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'getLabEqDbCrews').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadLabEqCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqCrewLoadError.type));
    });
  });

  describe('createCrew$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      spyOn(serviceStub, 'createLabEqCrew').and.returnValue(of(LabEqCrew));
      actions = hot('-a-|', { a: LabEqActions.CreateLabEqCrew({ payload: LabEqCrew }) });
      expect(effects.createLabEqCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqCrewCreated({ payload: LabEqCrew }) }));
    });


    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      spyOn(serviceStub, 'createLabEqCrew').and.returnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateLabEqCrew({ payload: LabEqCrew }) });
      effects.createLabEqCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqCrewCreateError.type));;
    });
  });

  describe('updateCrew$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      spyOn(serviceStub, 'updateLabEqCrew').and.returnValue(of(LabEqCrew));
      actions = hot('-a-|', { a: LabEqActions.LabEqCrewUpdate({ payload: LabEqCrew }) });
      expect(effects.updateLabEqCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqCrewUpdated({ payload: LabEqCrew }) }));
    });

    it('should emit an appropriate action error', () => {
      const LabEqCrew = new LabEqCrewDto();
      actions = hot('a', { a: LabEqActions.LabEqCrewUpdate({ payload: LabEqCrew }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'updateLabEqCrew').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateLabEqCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqCrewUpdateError.type));
    });
  });

  describe('deleteCrew$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.LabEqCrewDelete({ id: 'CrewId' }) });
      const serviceStub = TestBed.inject(CrewService);
      const serviceStubSpy = spyOn(serviceStub, 'deleteLabEqCrewByID').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteLabEqCrew$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('CrewId');
    });

    it('should emit a CrewDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.LabEqCrewDelete({ id: 'CrewId' }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'deleteLabEqCrewByID').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteLabEqCrew$).toBeObservable(hot('a', { a: LabEqActions.LabEqCrewDeleted({ id: 'CrewId' }) }));
    });

    it('should emit a CrewDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.LabEqCrewDelete({ id: 'crew-id' }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'deleteLabEqCrewByID').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteLabEqCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqCrewDeleteError.type));
    });
  });

});
