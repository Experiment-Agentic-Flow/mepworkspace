import { TestBed, async } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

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
import { RateTableService } from '../services/ratetable.service';
import { BlendedRateTableService } from '../services/blendedRateTable.service';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';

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
      getDbCrews() { },
      createCrew() { },
      updateCrew() { },
      deleteCrewByID() { },
    };
    
    const rateTableServiceStub: RateTableService = <any>{
      getDbRateTables() { },
      createRateTable() { },
      updateRateTable() { },
      deleteRateTable() { },
      getRateTableMembersByTableId() {},
      createRateTableMember() {},
      updateRateTableMember() {},
      deleteRateTableMembers() {},
      addBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {},
      removeBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {},
      addUserRate(rateTableId: string, userRateColumn: UserRateColumn) {},
      removeUserRate(rateTableId: string, userRateColumn: UserRateColumn) {},
    };

    const blendedRateTableServiceStub: BlendedRateTableService = <any>{
      getDbBlendedRateTables() { },
      createBlendRateTable() { },
      updateBlendedRateTable() { },
      deleteBlendedRateTable() { },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule, StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LabEqDbsEffects,
        provideMockActions(() => actions),
        { provide: DatabaseService, useFactory: () => databaseServiceStub },
        { provide: LabEqTradeService, useFactory: () => tradeServiceStub },
        { provide: CrewService, useFactory: () => crewServiceStub },
        { provide: BlendedRateTableService, useFactory: () => blendedRateTableServiceStub },
        { provide: RateTableService, useFactory: () => rateTableServiceStub}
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

  describe('loadCrews$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'getDbCrews').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadCrews({ payload: 'DBID' }) });
      expect(effects.loadLabEqCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.CrewsLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving crew', () => {
      actions = hot('a', { a: LabEqActions.LoadCrews({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'getDbCrews').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadLabEqCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewLoadError.type));
    });
  });

  describe('createCrew$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      spyOn(serviceStub, 'createCrew').and.returnValue(of(LabEqCrew));
      actions = hot('-a-|', { a: LabEqActions.CreateCrew({ payload: LabEqCrew }) });
      expect(effects.createCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.CrewCreated({ payload: LabEqCrew }) }));
    });


    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      spyOn(serviceStub, 'createCrew').and.returnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateCrew({ payload: LabEqCrew }) });
      effects.createCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewCreateError.type));;
    });
  });

  describe('updateCrew$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      spyOn(serviceStub, 'updateCrew').and.returnValue(of(LabEqCrew));
      actions = hot('-a-|', { a: LabEqActions.CrewUpdate({ payload: LabEqCrew }) });
      expect(effects.updateCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.CrewUpdated({ payload: LabEqCrew }) }));
    });

    it('should emit an appropriate action error', () => {
      const LabEqCrew = new LabEqCrewDto();
      actions = hot('a', { a: LabEqActions.CrewUpdate({ payload: LabEqCrew }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'updateCrew').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewUpdateError.type));
    });
  });

  describe('deleteCrew$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.CrewDelete({ id: 'CrewId' }) });
      const serviceStub = TestBed.inject(CrewService);
      const serviceStubSpy = spyOn(serviceStub, 'deleteCrewByID').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteCrew$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('CrewId');
    });

    it('should emit a CrewDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.CrewDelete({ id: 'CrewId' }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'deleteCrewByID').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteCrew$).toBeObservable(hot('a', { a: LabEqActions.CrewDeleted({ id: 'CrewId' }) }));
    });

    it('should emit a CrewDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.CrewDelete({ id: 'crew-id' }) });
      const serviceStub = TestBed.inject(CrewService);
      spyOn(serviceStub, 'deleteCrewByID').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewDeleteError.type));
    });
  });

  //BlendedRateTable
  describe('loadBlendedRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      spyOn(serviceStub, 'getDbBlendedRateTables').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadBlendedRateTable({ payload: 'DBID' }) });
      expect(effects.loadBlendedRateTable$).toBeObservable(hot('-a-|', { a: LabEqActions.BlendedRateTablesLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving blendedRateTable', () => {
      actions = hot('a', { a: LabEqActions.LoadBlendedRateTable({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      spyOn(serviceStub, 'getDbBlendedRateTables').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadBlendedRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.BlendedRateTableLoadError.type));
    });
  });

  describe('createBlendedRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      spyOn(serviceStub, 'createBlendRateTable').and.returnValue(of(BlendedRateTable));
      actions = hot('-a-|', { a: LabEqActions.CreateBlendedRateTable({ payload: BlendedRateTable }) });
      expect(effects.createBlendedRateTable$).toBeObservable(hot('-a-|', { a: LabEqActions.BlendedRateTableCreated({ payload: BlendedRateTable }) }));
    });


    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      spyOn(serviceStub, 'createBlendRateTable').and.returnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateBlendedRateTable({ payload: BlendedRateTable }) });
      effects.createBlendedRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.BlendedRateTableCreateError.type));;
    });
  });

  describe('updateBlendedRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      spyOn(serviceStub, 'updateBlendedRateTable').and.returnValue(of(BlendedRateTable));
      actions = hot('-a-|', { a: LabEqActions.BlendedRateTableUpdate({ payload: BlendedRateTable }) });
      expect(effects.updateBlendedRateTable$).toBeObservable(hot('-a-|', { a: LabEqActions.BlendedRateTableUpdated({ payload: BlendedRateTable }) }));
    });

    it('should emit an appropriate action error', () => {
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      actions = hot('a', { a: LabEqActions.BlendedRateTableUpdate({ payload: BlendedRateTable }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      spyOn(serviceStub, 'updateBlendedRateTable').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateBlendedRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.BlendedRateTableUpdateError.type));
    });
  });

  describe('deleteBlendedRateTable$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.BlendedRateTableDelete({ id: 'BlendedRateTableId' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const serviceStubSpy = spyOn(serviceStub, 'deleteBlendedRateTable').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteBlendedRateTable$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('BlendedRateTableId');
    });

    it('should emit a BlendedRateTableDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.BlendedRateTableDelete({ id: 'BlendedRateTableId' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      spyOn(serviceStub, 'deleteBlendedRateTable').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteBlendedRateTable$).toBeObservable(hot('a', { a: LabEqActions.BlendedRateTableDeleted({ id: 'BlendedRateTableId' }) }));
    });

    it('should emit a CrewDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.BlendedRateTableDelete({ id: 'crew-id' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      spyOn(serviceStub, 'deleteBlendedRateTable').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteBlendedRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.BlendedRateTableDeleteError.type));
    });
  });

  //RateTables  
  describe('loadRateTables$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      spyOn(serviceStub, 'getDbRateTables').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadRateTables({ payload: 'DBID' }) });
      expect(effects.loadLabEqRateTable$).toBeObservable(hot('-a-|', { a: LabEqActions.RateTablesLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving RateTable', () => {
      actions = hot('a', { a: LabEqActions.LoadRateTables({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(RateTableService);
      spyOn(serviceStub, 'getDbRateTables').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadLabEqRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTablesLoadError.type));
    });
  });

  describe('createRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTable = new LabEqRateTableDto();
      spyOn(serviceStub, 'createRateTable').and.returnValue(of(LabEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.CreateRateTable({ payload: LabEqRateTable }) });
      expect(effects.createRateTable$).toBeObservable(hot('-a-|', { a: LabEqActions.RateTableCreated({ payload: LabEqRateTable }) }));
    });


    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTable = new LabEqRateTableDto();
      spyOn(serviceStub, 'createRateTable').and.returnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateRateTable({ payload: LabEqRateTable }) });
      effects.createRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTableCreateError.type));;
    });
  });

  describe('updateRateTable', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTable = new LabEqRateTableDto();
      spyOn(serviceStub, 'updateRateTable').and.returnValue(of(LabEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.RateTableUpdate({ payload: LabEqRateTable }) });
      expect(effects.updateRateTable$).toBeObservable(hot('-a-|', { a: LabEqActions.RateTableUpdated({ payload: LabEqRateTable }) }));
    });

    it('should emit an appropriate action error', () => {
      const LabEqRateTable = new LabEqRateTableDto();
      actions = hot('a', { a: LabEqActions.RateTableUpdate({ payload: LabEqRateTable }) });
      const serviceStub = TestBed.inject(RateTableService);
      spyOn(serviceStub, 'updateRateTable').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTableUpdateError.type));
    });
  });

  describe('deleteRateTable$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.RateTableDelete({ id: 'RateTableId' }) });
      const serviceStub = TestBed.inject(RateTableService);
      const serviceStubSpy = spyOn(serviceStub, 'deleteRateTable').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRateTable$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('RateTableId');
    });

    it('should emit a RateTableDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.RateTableDelete({ id: 'RateTableId' }) });
      const serviceStub = TestBed.inject(RateTableService);
      spyOn(serviceStub, 'deleteRateTable').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteRateTable$).toBeObservable(hot('a', { a: LabEqActions.RateTableDeleted({ id: 'RateTableId' }) }));
    });

    it('should emit a RateTableDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.RateTableDelete({ id: 'RateTable-id' }) });
      const serviceStub = TestBed.inject(RateTableService);
      spyOn(serviceStub, 'deleteRateTable').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRateTable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTableDeleteError.type));
    });
  });

    //RateTableMembers  
    describe('loadRateTableMembers$', () => {
      it('should work', () => {
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'getRateTableMembersByTableId').and.returnValue(of([]) as any);
        actions = hot('-a-|', { a: LabEqActions.LoadRateTableMembers({ payload: 'RATETABLEMEMBERID' }) });
        expect(effects.loadRateTableMembers$).toBeObservable(hot('-a-|', { a: LabEqActions.RateTableMembersLoaded({ payload: [] }) }));
      });
  
      it('should emit an error action when there has been error retrieving RateTableMember', () => {
        actions = hot('a', { a: LabEqActions.LoadRateTableMembers({ payload: 'RATETABLEMEMBERID' }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'getRateTableMembersByTableId').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.loadRateTableMembers$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTableMembersLoadError.type));
      });
    });

    describe('createRateTableMember$', () => {
      it('should work', () => {
        const serviceStub = TestBed.inject(RateTableService);
        const labEqRateTableMember = new LabEqRateTableMemberDto();
        spyOn(serviceStub, 'createRateTableMember').and.returnValue(of(labEqRateTableMember));
        actions = hot('-a-|', { a: LabEqActions.CreateRateTableMember({ payload: labEqRateTableMember }) });
        expect(effects.createRateTableMember$).toBeObservable(hot('-a-|', { a: LabEqActions.RateTableMemberCreated({ payload: labEqRateTableMember }) }));
      });
  
  
      it('should emit an appropriate action error', () => {
        const serviceStub = TestBed.inject(RateTableService);
        const LabEqRateTableMember = new LabEqRateTableMemberDto();
        spyOn(serviceStub, 'createRateTableMember').and.returnValue(throwError('test-error'));
        actions = hot('-a-|', { a: LabEqActions.CreateRateTableMember({ payload: LabEqRateTableMember }) });
        effects.createRateTableMember$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTableMemberCreateError.type));;
      });
    });

    describe('updateRateTableMember', () => {
      it('should work', () => {
        const serviceStub = TestBed.inject(RateTableService);
        const LabEqRateTableMember = new LabEqRateTableMemberDto();
        spyOn(serviceStub, 'updateRateTableMember').and.returnValue(of([LabEqRateTableMember]));
        actions = hot('-a-|', { a: LabEqActions.RateTableMemberUpdate({ payload: [LabEqRateTableMember] }) });
        expect(effects.updateRateTableMember$).toBeObservable(hot('-a-|', { a: LabEqActions.RateTableMemberUpdated({ payload: [LabEqRateTableMember] }) }));
      });
  
      it('should emit an appropriate action error', () => {
        const LabEqRateTableMember = new LabEqRateTableMemberDto();
        actions = hot('a', { a: LabEqActions.RateTableMemberUpdate({ payload: [LabEqRateTableMember] }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'updateRateTableMember').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.updateRateTableMember$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTableMemberUpdateError.type));
      });
    });
  
    describe('deleteRateTableMember$', () => {
      it('should work', () => {
        actions = hot('a', { a: LabEqActions.RateTableMembersDelete({ ids: ['RateTableMemberId'] }) });
        const serviceStub = TestBed.inject(RateTableService);
        const serviceStubSpy = spyOn(serviceStub, 'deleteRateTableMembers').and.returnValue(cold('a|', {}));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.deleteRateTableMembers$.subscribe();
        getTestScheduler().flush();
        expect(serviceStubSpy).toHaveBeenCalled();
      });
  
      it('should emit a RateTableDeleted action on success', () => {
        actions = hot('a', { a: LabEqActions.RateTableMembersDelete({ ids: ['RateTableMemberId'] }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'deleteRateTableMembers').and.returnValue(cold('a|', {}));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        expect(subject.deleteRateTableMembers$).toBeObservable(hot('a', { a: LabEqActions.RateTableMembersDeleted({ ids: ['RateTableMemberId' ]}) }));
      });
  
      it('should emit a RateTableMemberDeletedError action on failure', () => {
        actions = hot('a', { a: LabEqActions.RateTableMembersDelete({ ids: ['RateTableMember-id'] }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'deleteRateTableMembers').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.deleteRateTableMembers$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RateTableMembersDeleteError.type));
      });
    });

    describe('addBaseRateColumn$', () => {
      it('should call addBaseRate() and dispatch BaseRateColumnAdded action when service returns valid result', () => {
        const rateTableId = "rt-1";
        const baseRateColumn = new BaseRateColumn();
        baseRateColumn.id = 'br-1';
        baseRateColumn.name = 'br-name';

        const serviceStub = TestBed.inject(RateTableService);
        const labEqRateTable = new LabEqRateTableDto();
        labEqRateTable.id = "1";
        labEqRateTable.name = "Test 1";

        spyOn(serviceStub, 'addBaseRate').and.returnValue(of(labEqRateTable));
        actions = hot('-a-|', { a: LabEqActions.BaseRateColumnAdd({ rateTableId, payload: baseRateColumn }) });
        expect(effects.addBaseRateColumn$).toBeObservable(hot('-a-|', { a: LabEqActions.BaseRateColumnAdded({ payload: labEqRateTable }) }));

      })

      it('should call addBaseRate() and dispatch BaseRateColumnAddError action when service returns error', () => {
        const rateTableId = "rt-1";
        const baseRateColumn = new BaseRateColumn();
        baseRateColumn.id = 'br-1';
        baseRateColumn.name = 'br-name';

        actions = hot('a', { a: LabEqActions.BaseRateColumnAdd({ rateTableId, payload: baseRateColumn }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'addBaseRate').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.addBaseRateColumn$.subscribe((result) => expect(result.type).toEqual(LabEqActions.BaseRateColumnAddError.type));
      })
    })

    describe('removeBaseRateColumn$', () => {
      it('should call removeBaseRate() and dispatch BaseRateColumnRemoved action when service returns valid result', () => {
        const rateTableId = "rt-1";
        const baseRateColumn = new BaseRateColumn();
        baseRateColumn.id = 'br-1';
        baseRateColumn.name = 'br-name';

        const serviceStub = TestBed.inject(RateTableService);
        const labEqRateTable = new LabEqRateTableDto();
        labEqRateTable.id = "1";
        labEqRateTable.name = "Test 1";

        spyOn(serviceStub, 'removeBaseRate').and.returnValue(of(labEqRateTable));
        actions = hot('-a-|', { a: LabEqActions.BaseRateColumnRemove({ rateTableId, payload: baseRateColumn }) });
        expect(effects.removeBaseRateColumn$).toBeObservable(hot('-a-|', { a: LabEqActions.BaseRateColumnRemoved({ payload: labEqRateTable }) }));
      })

      it('should call removeBaseRate() and dispatch BaseRateColumnRemoveError action when service returns error', () => {
        const rateTableId = "rt-1";
        const baseRateColumn = new BaseRateColumn();
        baseRateColumn.id = 'br-1';
        baseRateColumn.name = 'br-name';

        actions = hot('a', { a: LabEqActions.BaseRateColumnRemove({ rateTableId, payload: baseRateColumn }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'removeBaseRate').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.removeBaseRateColumn$.subscribe((result) => expect(result.type).toEqual(LabEqActions.BaseRateColumnRemoveError.type));
      })
    })

    describe('addUserRateColumn$', () => {
      it('should call addUserRate() and dispatch UserRateColumnAdded action when service returns valid result', () => {
        const rateTableId = "rt-1";
        const userRateColumn = new UserRateColumn();
        userRateColumn.id = 'br-1';
        userRateColumn.name = 'br-name';

        const serviceStub = TestBed.inject(RateTableService);
        const labEqRateTable = new LabEqRateTableDto();
        labEqRateTable.id = "1";
        labEqRateTable.name = "Test 1";

        spyOn(serviceStub, 'addUserRate').and.returnValue(of(labEqRateTable));
        actions = hot('-a-|', { a: LabEqActions.UserRateColumnAdd({ rateTableId, payload: userRateColumn }) });
        expect(effects.addUserRateColumn$).toBeObservable(hot('-a-|', { a: LabEqActions.UserRateColumnAdded({ payload: labEqRateTable }) }));

      })

      it('should call addUserRate() and dispatch UserRateColumnAddError action when service returns error', () => {
        const rateTableId = "rt-1";
        const userRateColumn = new UserRateColumn();
        userRateColumn.id = 'br-1';
        userRateColumn.name = 'br-name';

        actions = hot('a', { a: LabEqActions.UserRateColumnAdd({ rateTableId, payload: userRateColumn }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'addUserRate').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.addUserRateColumn$.subscribe((result) => expect(result.type).toEqual(LabEqActions.UserRateColumnAddError.type));
      })
    })

    describe('removeUserRateColumn$', () => {
      it('should call removeUserRate() and dispatch UserRateColumnRemoved action when service returns valid result', () => {
        const rateTableId = "rt-1";
        const userRateColumn = new UserRateColumn();
        userRateColumn.id = 'br-1';
        userRateColumn.name = 'br-name';

        const serviceStub = TestBed.inject(RateTableService);
        const labEqRateTable = new LabEqRateTableDto();
        labEqRateTable.id = "1";
        labEqRateTable.name = "Test 1";

        spyOn(serviceStub, 'removeUserRate').and.returnValue(of(labEqRateTable));
        actions = hot('-a-|', { a: LabEqActions.UserRateColumnRemove({ rateTableId, payload: userRateColumn }) });
        expect(effects.removeUserRateColumn$).toBeObservable(hot('-a-|', { a: LabEqActions.UserRateColumnRemoved({ payload: labEqRateTable }) }));
      })

      it('should call removeUserRate() and dispatch UserRateColumnRemoveError action when service returns error', () => {
        const rateTableId = "rt-1";
        const userRateColumn = new UserRateColumn();
        userRateColumn.id = 'br-1';
        userRateColumn.name = 'br-name';

        actions = hot('a', { a: LabEqActions.UserRateColumnRemove({ rateTableId, payload: userRateColumn }) });
        const serviceStub = TestBed.inject(RateTableService);
        spyOn(serviceStub, 'removeUserRate').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.removeUserRateColumn$.subscribe((result) => expect(result.type).toEqual(LabEqActions.UserRateColumnRemoveError.type));
      })
    })
});
