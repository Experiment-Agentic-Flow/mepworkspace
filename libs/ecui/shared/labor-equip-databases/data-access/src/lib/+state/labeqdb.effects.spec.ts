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
import { RatetableService } from '../services/ratetable.service';
import { BlendedRateTableService } from '../services/blendedRateTable.service';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';
import { LabEqRateTableDto } from '../models/dto/labeqratetabledto';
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
    
    const ratetableServiceStub: RatetableService = <any>{
      getDbRatetables() { },
      createRatetable() { },
      updateRatetable() { },
      deleteRatetable() { },
      getRateTableMembersByTableId() {},
      createRatetableMember() {},
      updateRatetableMember() {},
      deleteRatetableMembers() {}
    };

    const blendedRateTableServiceStub: BlendedRateTableService = <any>{
      getDbBlendedRateTables() { },
      createBlendRateTable() { },
      updateBlendedRateTable() { },
      deleteBlendedRateTable() { },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        LabEqDbsEffects,
        provideMockActions(() => actions),
        { provide: DatabaseService, useFactory: () => databaseServiceStub },
        { provide: LabEqTradeService, useFactory: () => tradeServiceStub },
        { provide: CrewService, useFactory: () => crewServiceStub },
        { provide: BlendedRateTableService, useFactory: () => blendedRateTableServiceStub },
        { provide: RatetableService, useFactory: () => ratetableServiceStub}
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
      expect(effects.loadBlendedRateTable$).toBeObservable(hot('-a-|', { a: LabEqActions.BlendedRateTableLoaded({ payload: [] }) }));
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

  //Ratetables  
  describe('loadRatetables$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RatetableService);
      spyOn(serviceStub, 'getDbRatetables').and.returnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadRatetables({ payload: 'DBID' }) });
      expect(effects.loadLabEqRatetable$).toBeObservable(hot('-a-|', { a: LabEqActions.RatetablesLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving Ratetable', () => {
      actions = hot('a', { a: LabEqActions.LoadRatetables({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(RatetableService);
      spyOn(serviceStub, 'getDbRatetables').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadLabEqRatetable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetablesLoadError.type));
    });
  });

  describe('createRatetable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RatetableService);
      const LabEqRatetable = new LabEqRateTableDto();
      spyOn(serviceStub, 'createRatetable').and.returnValue(of(LabEqRatetable));
      actions = hot('-a-|', { a: LabEqActions.CreateRatetable({ payload: LabEqRatetable }) });
      expect(effects.createRatetable$).toBeObservable(hot('-a-|', { a: LabEqActions.RatetableCreated({ payload: LabEqRatetable }) }));
    });


    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(RatetableService);
      const LabEqRatetable = new LabEqRateTableDto();
      spyOn(serviceStub, 'createRatetable').and.returnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateRatetable({ payload: LabEqRatetable }) });
      effects.createRatetable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetableCreateError.type));;
    });
  });

  describe('updateRatetable', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RatetableService);
      const LabEqRatetable = new LabEqRateTableDto();
      spyOn(serviceStub, 'updateRatetable').and.returnValue(of(LabEqRatetable));
      actions = hot('-a-|', { a: LabEqActions.RatetableUpdate({ payload: LabEqRatetable }) });
      expect(effects.updateRatetable$).toBeObservable(hot('-a-|', { a: LabEqActions.RatetableUpdated({ payload: LabEqRatetable }) }));
    });

    it('should emit an appropriate action error', () => {
      const LabEqRatetable = new LabEqRateTableDto();
      actions = hot('a', { a: LabEqActions.RatetableUpdate({ payload: LabEqRatetable }) });
      const serviceStub = TestBed.inject(RatetableService);
      spyOn(serviceStub, 'updateRatetable').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateRatetable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetableUpdateError.type));
    });
  });

  describe('deleteRatetable$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.RatetableDelete({ id: 'RatetableId' }) });
      const serviceStub = TestBed.inject(RatetableService);
      const serviceStubSpy = spyOn(serviceStub, 'deleteRatetable').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRatetable$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('RatetableId');
    });

    it('should emit a RatetableDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.RatetableDelete({ id: 'RatetableId' }) });
      const serviceStub = TestBed.inject(RatetableService);
      spyOn(serviceStub, 'deleteRatetable').and.returnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteRatetable$).toBeObservable(hot('a', { a: LabEqActions.RatetableDeleted({ id: 'RatetableId' }) }));
    });

    it('should emit a RatetableDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.RatetableDelete({ id: 'Ratetable-id' }) });
      const serviceStub = TestBed.inject(RatetableService);
      spyOn(serviceStub, 'deleteRatetable').and.returnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRatetable$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetableDeleteError.type));
    });
  });

    //RatetableMembers  
    describe('loadRatetableMembers$', () => {
      it('should work', () => {
        const serviceStub = TestBed.inject(RatetableService);
        spyOn(serviceStub, 'getRateTableMembersByTableId').and.returnValue(of([]) as any);
        actions = hot('-a-|', { a: LabEqActions.LoadRatetableMembers({ payload: 'RATETABLEMEMBERID' }) });
        expect(effects.loadLabEqRatetableMembers$).toBeObservable(hot('-a-|', { a: LabEqActions.RatetableMembersLoaded({ payload: [] }) }));
      });
  
      it('should emit an error action when there has been error retrieving Ratetable', () => {
        actions = hot('a', { a: LabEqActions.LoadRatetableMembers({ payload: 'RATETABLEMEMBERID' }) });
        const serviceStub = TestBed.inject(RatetableService);
        spyOn(serviceStub, 'getRateTableMembersByTableId').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.loadLabEqRatetableMembers$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetableMembersLoadError.type));
      });
    });

    describe('createRatetableMember$', () => {
      it('should work', () => {
        const serviceStub = TestBed.inject(RatetableService);
        const LabEqRatetableMember = new LabEqRateTableMemberDto();
        spyOn(serviceStub, 'createRatetableMember').and.returnValue(of(LabEqRatetableMember));
        actions = hot('-a-|', { a: LabEqActions.CreateRatetableMembers({ payload: LabEqRatetableMember }) });
        expect(effects.createRatetableMember$).toBeObservable(hot('-a-|', { a: LabEqActions.RatetableMembersCreated({ payload: LabEqRatetableMember }) }));
      });
  
  
      it('should emit an appropriate action error', () => {
        const serviceStub = TestBed.inject(RatetableService);
        const LabEqRatetableMember = new LabEqRateTableMemberDto();
        spyOn(serviceStub, 'createRatetableMember').and.returnValue(throwError('test-error'));
        actions = hot('-a-|', { a: LabEqActions.CreateRatetableMembers({ payload: LabEqRatetableMember }) });
        effects.createRatetableMember$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetableMembersCreateError.type));;
      });
    });

    describe('updateRatetableMember', () => {
      it('should work', () => {
        const serviceStub = TestBed.inject(RatetableService);
        const LabEqRatetableMember = new LabEqRateTableMemberDto();
        spyOn(serviceStub, 'updateRatetableMember').and.returnValue(of(LabEqRatetableMember));
        actions = hot('-a-|', { a: LabEqActions.RatetableMembersUpdate({ payload: LabEqRatetableMember }) });
        expect(effects.updateRatetableMember$).toBeObservable(hot('-a-|', { a: LabEqActions.RatetableMembersUpdated({ payload: LabEqRatetableMember }) }));
      });
  
      it('should emit an appropriate action error', () => {
        const LabEqRatetableMember = new LabEqRateTableMemberDto();
        actions = hot('a', { a: LabEqActions.RatetableMembersUpdate({ payload: LabEqRatetableMember }) });
        const serviceStub = TestBed.inject(RatetableService);
        spyOn(serviceStub, 'updateRatetableMember').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.updateRatetableMember$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetableMembersUpdateError.type));
      });
    });
  
    describe('deleteRatetableMember$', () => {
      it('should work', () => {
        actions = hot('a', { a: LabEqActions.RatetableMembersDelete({ ids: ['RatetableMemberId'] }) });
        const serviceStub = TestBed.inject(RatetableService);
        const serviceStubSpy = spyOn(serviceStub, 'deleteRatetableMembers').and.returnValue(cold('a|', {}));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.deleteRatetableMembers$.subscribe();
        getTestScheduler().flush();
        expect(serviceStubSpy).toHaveBeenCalled();
      });
  
      it('should emit a RatetableDeleted action on success', () => {
        actions = hot('a', { a: LabEqActions.RatetableMembersDelete({ ids: ['RatetableMemberId'] }) });
        const serviceStub = TestBed.inject(RatetableService);
        spyOn(serviceStub, 'deleteRatetableMembers').and.returnValue(cold('a|', {}));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        expect(subject.deleteRatetableMembers$).toBeObservable(hot('a', { a: LabEqActions.RatetableMembersDeleted({ ids: ['RatetableMemberId' ]}) }));
      });
  
      it('should emit a RatetableMemberDeletedError action on failure', () => {
        actions = hot('a', { a: LabEqActions.RatetableMembersDelete({ ids: ['RatetableMember-id'] }) });
        const serviceStub = TestBed.inject(RatetableService);
        spyOn(serviceStub, 'deleteRatetableMembers').and.returnValue(throwError('test-error'));
        const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
        subject.deleteRatetableMembers$.subscribe((result) => expect(result.type).toEqual(LabEqActions.RatetableMembersDeleteError.type));
      });
    });
});
