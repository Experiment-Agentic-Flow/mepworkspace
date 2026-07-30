import { TestBed } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';

import { LabEqDbsEffects } from './labeqdb.effects';

import { HttpClientModule } from '@angular/common/http';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';
import { BaseRateColumn } from '../models/dto/base-rate-column';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { UserRateColumn } from '../models/dto/user-rate-column';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { BlendedRateTableService } from '../services/blendedRateTable.service';
import { CrewService } from '../services/crew.service';
import { DatabaseService } from '../services/databases.service';
import { LabEqTradeService } from '../services/labeqtrade.service';
import { RateTableService } from '../services/ratetable.service';
import * as LabEqActions from './labeqdb.actions';

describe(LabEqDbsEffects.name, () => {
  let actions: Observable<any>;
  let effects: LabEqDbsEffects;

  beforeEach(() => {
    const databaseServiceStub: DatabaseService = <any>{
      getRateTableDbs() {},
      createRateTableDb() {},
      updateRateTableDb() {},
      deleteRateTableDb() {},
    };
    const tradeServiceStub: LabEqTradeService = <any>{
      getDbTrades() {},
      createTrade() {},
      updateTrade() {},
      deleteTrade() {},
    };

    const crewServiceStub: CrewService = <any>{
      getDbCrews() {},
      createCrew() {},
      updateCrew() {},
      deleteCrewByID() {},
    };

    const rateTableServiceStub: RateTableService = <any>{
      getDbRateTables() {},
      createRateTable() {},
      updateRateTable() {},
      deleteRateTable() {},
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
      getDbBlendedRateTables() {},
      createBlendRateTable() {},
      updateBlendedRateTable() {},
      deleteBlendedRateTable() {},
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
        { provide: RateTableService, useFactory: () => rateTableServiceStub },
      ],
    });
    effects = TestBed.inject(LabEqDbsEffects);
  });

  describe('loadLabEqDbs$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      jest.spyOn(serviceStub, 'getRateTableDbs').mockReturnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadLabEqDbs() });
      expect(effects.loadLabEqDbs$).toBeObservable(hot('-a-|', { a: LabEqActions.LabEqDbsLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving labeqdb', () => {
      actions = hot('a', { a: LabEqActions.LoadLabEqDbs() });

      const serviceStub = TestBed.inject(DatabaseService);
      jest.spyOn(serviceStub, 'getRateTableDbs').mockReturnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.loadLabEqDbs$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbsLoadError.type));
    });
  });

  describe('createLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      jest.spyOn(serviceStub, 'createRateTableDb').mockReturnValue(of(LabEqDb));

      actions = hot('-a-|', { a: LabEqActions.CreateLabEqDb({ payload: LabEqDb }) });
      expect(effects.createLabEqDb$).toBeObservable(
        hot('-a-|', { a: LabEqActions.LabEqDbCreated({ payload: LabEqDb }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      jest.spyOn(serviceStub, 'createRateTableDb').mockReturnValue(throwError('test-error'));

      actions = hot('-a-|', { a: LabEqActions.CreateLabEqDb({ payload: LabEqDb }) });
      effects.createLabEqDb$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbCreateError.type));
    });
  });

  describe('updateLabEqDb$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(DatabaseService);
      const LabEqDb = new LabEqDbDto();
      jest.spyOn(serviceStub, 'updateRateTableDb').mockReturnValue(of(LabEqDb));

      actions = hot('-a-|', { a: LabEqActions.LabEqDbUpdate({ payload: LabEqDb }) });
      expect(effects.updateLabEqDb$).toBeObservable(
        hot('-a-|', { a: LabEqActions.LabEqDbUpdated({ payload: LabEqDb }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const LabEqDb = new LabEqDbDto();
      actions = hot('a', { a: LabEqActions.LabEqDbUpdate({ payload: LabEqDb }) });
      const serviceStub = TestBed.inject(DatabaseService);
      jest.spyOn(serviceStub, 'updateRateTableDb').mockReturnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.updateLabEqDb$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbUpdateError.type));
    });
  });

  describe('deleteLabEqDb$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.LabEqDbDelete({ id: 'drawing-id' }) });

      const serviceStub = TestBed.inject(DatabaseService);
      const serviceStubSpy = jest.spyOn(serviceStub, 'deleteRateTableDb').mockReturnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteLabEqDb$.subscribe();
      getTestScheduler().flush();

      expect(serviceStubSpy).toHaveBeenCalledWith('drawing-id');
    });

    it('should emit a LabEqDbDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.LabEqDbDelete({ id: 'drawing-id' }) });

      const serviceStub = TestBed.inject(DatabaseService);
      jest.spyOn(serviceStub, 'deleteRateTableDb').mockReturnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteLabEqDb$).toBeObservable(hot('a', { a: LabEqActions.LabEqDbDeleted({ id: 'drawing-id' }) }));
    });

    it('should call the toast service on failure', () => {
      actions = hot('a', { a: LabEqActions.LabEqDbDelete({ id: 'drawing-id' }) });

      const serviceStub = TestBed.inject(DatabaseService);
      jest.spyOn(serviceStub, 'deleteRateTableDb').mockReturnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.deleteLabEqDb$.subscribe((result) => expect(result.type).toEqual(LabEqActions.LabEqDbDeleteError.type));
    });
  });

  describe('loadTrades$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      jest.spyOn(serviceStub, 'getDbTrades').mockReturnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadTrades({ payload: 'DBID' }) });
      expect(effects.loadTrades$).toBeObservable(hot('-a-|', { a: LabEqActions.TradesLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving trade', () => {
      actions = hot('a', { a: LabEqActions.LoadTrades({ payload: 'DBID' }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      jest.spyOn(serviceStub, 'getDbTrades').mockReturnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.loadTrades$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradesLoadError.type));
    });
  });

  describe('createTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      const LabEqTrade = new LabEqTradeDto();
      jest.spyOn(serviceStub, 'createTrade').mockReturnValue(of(LabEqTrade));

      actions = hot('-a-|', { a: LabEqActions.CreateTrade({ payload: LabEqTrade }) });
      expect(effects.createTrade$).toBeObservable(
        hot('-a-|', { a: LabEqActions.TradeCreated({ payload: LabEqTrade }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      const LabEqTrade = new LabEqTradeDto();
      jest.spyOn(serviceStub, 'createTrade').mockReturnValue(throwError('test-error'));

      actions = hot('-a-|', { a: LabEqActions.CreateTrade({ payload: LabEqTrade }) });
      effects.createTrade$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradeCreateError.type));
    });
  });

  describe('updateTrade$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(LabEqTradeService);
      const LabEqTrade = new LabEqTradeDto();
      jest.spyOn(serviceStub, 'updateTrade').mockReturnValue(of(LabEqTrade));

      actions = hot('-a-|', { a: LabEqActions.TradeUpdate({ payload: LabEqTrade }) });
      expect(effects.updateTrade$).toBeObservable(
        hot('-a-|', { a: LabEqActions.TradeUpdated({ payload: LabEqTrade }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const LabEqTrade = new LabEqTradeDto();
      actions = hot('a', { a: LabEqActions.TradeUpdate({ payload: LabEqTrade }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      jest.spyOn(serviceStub, 'updateTrade').mockReturnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.updateTrade$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradeUpdateError.type));
    });
  });

  describe('deleteTrade$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.TradeDelete({ id: 'TradeId' }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      const serviceStubSpy = jest.spyOn(serviceStub, 'deleteTrade').mockReturnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteTrade$.subscribe();
      getTestScheduler().flush();

      expect(serviceStubSpy).toHaveBeenCalledWith('TradeId');
    });

    it('should emit a TradeDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.TradeDelete({ id: 'TradeId' }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      jest.spyOn(serviceStub, 'deleteTrade').mockReturnValue(cold('a|', {}));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteTrade$).toBeObservable(hot('a', { a: LabEqActions.TradeDeleted({ id: 'TradeId' }) }));
    });

    it('should emit a TradeDeleteError action on failure', () => {
      actions = hot('a', { a: LabEqActions.TradeDelete({ id: 'trade-id' }) });

      const serviceStub = TestBed.inject(LabEqTradeService);
      jest.spyOn(serviceStub, 'deleteTrade').mockReturnValue(throwError('test-error'));

      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);

      subject.deleteTrade$.subscribe((result) => expect(result.type).toEqual(LabEqActions.TradeDeleteError.type));
    });
  });

  describe('loadLabEqCrew$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      jest.spyOn(serviceStub, 'getDbCrews').mockReturnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadCrews({ payload: 'DBID' }) });
      expect(effects.loadLabEqCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.CrewsLoaded({ payload: [] }) }));
    });

    it('should emit an error action when there has been error retrieving crew', () => {
      actions = hot('a', { a: LabEqActions.LoadCrews({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(CrewService);
      jest.spyOn(serviceStub, 'getDbCrews').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadLabEqCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewLoadError.type));
    });
  });

  describe('createCrew$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      jest.spyOn(serviceStub, 'createCrew').mockReturnValue(of(LabEqCrew));
      actions = hot('-a-|', { a: LabEqActions.CreateCrew({ payload: LabEqCrew }) });
      expect(effects.createCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.CrewCreated({ payload: LabEqCrew }) }));
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      jest.spyOn(serviceStub, 'createCrew').mockReturnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateCrew({ payload: LabEqCrew }) });
      effects.createCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewCreateError.type));
    });
  });

  describe('updateCrew$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(CrewService);
      const LabEqCrew = new LabEqCrewDto();
      jest.spyOn(serviceStub, 'updateCrew').mockReturnValue(of(LabEqCrew));
      actions = hot('-a-|', { a: LabEqActions.CrewUpdate({ payload: LabEqCrew }) });
      expect(effects.updateCrew$).toBeObservable(hot('-a-|', { a: LabEqActions.CrewUpdated({ payload: LabEqCrew }) }));
    });

    it('should emit an appropriate action error', () => {
      const LabEqCrew = new LabEqCrewDto();
      actions = hot('a', { a: LabEqActions.CrewUpdate({ payload: LabEqCrew }) });
      const serviceStub = TestBed.inject(CrewService);
      jest.spyOn(serviceStub, 'updateCrew').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewUpdateError.type));
    });
  });

  describe('deleteCrew$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.CrewDelete({ id: 'CrewId' }) });
      const serviceStub = TestBed.inject(CrewService);
      const serviceStubSpy = jest.spyOn(serviceStub, 'deleteCrewByID').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteCrew$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('CrewId');
    });

    it('should emit a CrewDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.CrewDelete({ id: 'CrewId' }) });
      const serviceStub = TestBed.inject(CrewService);
      jest.spyOn(serviceStub, 'deleteCrewByID').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteCrew$).toBeObservable(hot('a', { a: LabEqActions.CrewDeleted({ id: 'CrewId' }) }));
    });

    it('should emit a CrewDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.CrewDelete({ id: 'crew-id' }) });
      const serviceStub = TestBed.inject(CrewService);
      jest.spyOn(serviceStub, 'deleteCrewByID').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteCrew$.subscribe((result) => expect(result.type).toEqual(LabEqActions.CrewDeleteError.type));
    });
  });

  //BlendedRateTable
  describe('loadBlendedRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      jest.spyOn(serviceStub, 'getDbBlendedRateTables').mockReturnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadBlendedRateTable({ payload: 'DBID' }) });
      expect(effects.loadBlendedRateTable$).toBeObservable(
        hot('-a-|', { a: LabEqActions.BlendedRateTablesLoaded({ payload: [] }) })
      );
    });

    it('should emit an error action when there has been error retrieving blendedRateTable', () => {
      actions = hot('a', { a: LabEqActions.LoadBlendedRateTable({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      jest.spyOn(serviceStub, 'getDbBlendedRateTables').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadBlendedRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.BlendedRateTableLoadError.type)
      );
    });
  });

  describe('createBlendedRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      jest.spyOn(serviceStub, 'createBlendRateTable').mockReturnValue(of(BlendedRateTable));
      actions = hot('-a-|', { a: LabEqActions.CreateBlendedRateTable({ payload: BlendedRateTable }) });
      expect(effects.createBlendedRateTable$).toBeObservable(
        hot('-a-|', { a: LabEqActions.BlendedRateTableCreated({ payload: BlendedRateTable }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      jest.spyOn(serviceStub, 'createBlendRateTable').mockReturnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateBlendedRateTable({ payload: BlendedRateTable }) });
      effects.createBlendedRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.BlendedRateTableCreateError.type)
      );
    });
  });

  describe('updateBlendedRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      jest.spyOn(serviceStub, 'updateBlendedRateTable').mockReturnValue(of(BlendedRateTable));
      actions = hot('-a-|', { a: LabEqActions.BlendedRateTableUpdate({ payload: BlendedRateTable }) });
      expect(effects.updateBlendedRateTable$).toBeObservable(
        hot('-a-|', { a: LabEqActions.BlendedRateTableUpdated({ payload: BlendedRateTable }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const BlendedRateTable = new LabEqBlendedRateTableDto();
      actions = hot('a', { a: LabEqActions.BlendedRateTableUpdate({ payload: BlendedRateTable }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      jest.spyOn(serviceStub, 'updateBlendedRateTable').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateBlendedRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.BlendedRateTableUpdateError.type)
      );
    });
  });

  describe('deleteBlendedRateTable$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.BlendedRateTableDelete({ id: 'BlendedRateTableId' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      const serviceStubSpy = jest.spyOn(serviceStub, 'deleteBlendedRateTable').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteBlendedRateTable$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('BlendedRateTableId');
    });

    it('should emit a BlendedRateTableDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.BlendedRateTableDelete({ id: 'BlendedRateTableId' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      jest.spyOn(serviceStub, 'deleteBlendedRateTable').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteBlendedRateTable$).toBeObservable(
        hot('a', { a: LabEqActions.BlendedRateTableDeleted({ id: 'BlendedRateTableId' }) })
      );
    });

    it('should emit a CrewDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.BlendedRateTableDelete({ id: 'crew-id' }) });
      const serviceStub = TestBed.inject(BlendedRateTableService);
      jest.spyOn(serviceStub, 'deleteBlendedRateTable').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteBlendedRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.BlendedRateTableDeleteError.type)
      );
    });
  });

  //RateTables
  describe('loadLabEqRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'getDbRateTables').mockReturnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadRateTables({ payload: 'DBID' }) });
      expect(effects.loadLabEqRateTable$).toBeObservable(
        hot('-a-|', { a: LabEqActions.RateTablesLoaded({ payload: [] }) })
      );
    });

    it('should emit an error action when there has been error retrieving RateTable', () => {
      actions = hot('a', { a: LabEqActions.LoadRateTables({ payload: 'DBID' }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'getDbRateTables').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadLabEqRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTablesLoadError.type)
      );
    });
  });

  describe('createRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTable = new LabEqRateTableDto();
      jest.spyOn(serviceStub, 'createRateTable').mockReturnValue(of(LabEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.CreateRateTable({ payload: LabEqRateTable }) });
      expect(effects.createRateTable$).toBeObservable(
        hot('-a-|', { a: LabEqActions.RateTableCreated({ payload: LabEqRateTable }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTable = new LabEqRateTableDto();
      jest.spyOn(serviceStub, 'createRateTable').mockReturnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateRateTable({ payload: LabEqRateTable }) });
      effects.createRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTableCreateError.type)
      );
    });
  });

  describe('updateRateTable$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTable = new LabEqRateTableDto();
      jest.spyOn(serviceStub, 'updateRateTable').mockReturnValue(of(LabEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.RateTableUpdate({ payload: LabEqRateTable }) });
      expect(effects.updateRateTable$).toBeObservable(
        hot('-a-|', { a: LabEqActions.RateTableUpdated({ payload: LabEqRateTable }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const LabEqRateTable = new LabEqRateTableDto();
      actions = hot('a', { a: LabEqActions.RateTableUpdate({ payload: LabEqRateTable }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'updateRateTable').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTableUpdateError.type)
      );
    });
  });

  describe('deleteRateTable$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.RateTableDelete({ id: 'RateTableId' }) });
      const serviceStub = TestBed.inject(RateTableService);
      const serviceStubSpy = jest.spyOn(serviceStub, 'deleteRateTable').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRateTable$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalledWith('RateTableId');
    });

    it('should emit a RateTableDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.RateTableDelete({ id: 'RateTableId' }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'deleteRateTable').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteRateTable$).toBeObservable(
        hot('a', { a: LabEqActions.RateTableDeleted({ id: 'RateTableId' }) })
      );
    });

    it('should emit a RateTableDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.RateTableDelete({ id: 'RateTable-id' }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'deleteRateTable').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRateTable$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTableDeleteError.type)
      );
    });
  });

  //RateTableMembers
  describe('loadRateTableMembers$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'getRateTableMembersByTableId').mockReturnValue(of([]) as any);
      actions = hot('-a-|', { a: LabEqActions.LoadRateTableMembers({ payload: 'RATETABLEMEMBERID' }) });
      expect(effects.loadRateTableMembers$).toBeObservable(
        hot('-a-|', { a: LabEqActions.RateTableMembersLoaded({ payload: [] }) })
      );
    });

    it('should emit an error action when there has been error retrieving RateTableMember', () => {
      actions = hot('a', { a: LabEqActions.LoadRateTableMembers({ payload: 'RATETABLEMEMBERID' }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'getRateTableMembersByTableId').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.loadRateTableMembers$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTableMembersLoadError.type)
      );
    });
  });

  describe('createRateTableMember$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const labEqRateTableMember = new LabEqRateTableMemberDto();
      jest.spyOn(serviceStub, 'createRateTableMember').mockReturnValue(of(labEqRateTableMember));
      actions = hot('-a-|', { a: LabEqActions.CreateRateTableMember({ payload: labEqRateTableMember }) });
      expect(effects.createRateTableMember$).toBeObservable(
        hot('-a-|', { a: LabEqActions.RateTableMemberCreated({ payload: labEqRateTableMember }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTableMember = new LabEqRateTableMemberDto();
      jest.spyOn(serviceStub, 'createRateTableMember').mockReturnValue(throwError('test-error'));
      actions = hot('-a-|', { a: LabEqActions.CreateRateTableMember({ payload: LabEqRateTableMember }) });
      effects.createRateTableMember$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTableMemberCreateError.type)
      );
    });
  });

  describe('updateRateTableMember$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(RateTableService);
      const LabEqRateTableMember = new LabEqRateTableMemberDto();
      jest.spyOn(serviceStub, 'updateRateTableMember').mockReturnValue(of([LabEqRateTableMember]));
      actions = hot('-a-|', { a: LabEqActions.RateTableMemberUpdate({ payload: [LabEqRateTableMember] }) });
      expect(effects.updateRateTableMember$).toBeObservable(
        hot('-a-|', { a: LabEqActions.RateTableMemberUpdated({ payload: [LabEqRateTableMember] }) })
      );
    });

    it('should emit an appropriate action error', () => {
      const LabEqRateTableMember = new LabEqRateTableMemberDto();
      actions = hot('a', { a: LabEqActions.RateTableMemberUpdate({ payload: [LabEqRateTableMember] }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'updateRateTableMember').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.updateRateTableMember$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTableMemberUpdateError.type)
      );
    });
  });

  describe('deleteRateTableMembers$', () => {
    it('should work', () => {
      actions = hot('a', { a: LabEqActions.RateTableMembersDelete({ ids: ['RateTableMemberId'] }) });
      const serviceStub = TestBed.inject(RateTableService);
      const serviceStubSpy = jest.spyOn(serviceStub, 'deleteRateTableMembers').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRateTableMembers$.subscribe();
      getTestScheduler().flush();
      expect(serviceStubSpy).toHaveBeenCalled();
    });

    it('should emit a RateTableDeleted action on success', () => {
      actions = hot('a', { a: LabEqActions.RateTableMembersDelete({ ids: ['RateTableMemberId'] }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'deleteRateTableMembers').mockReturnValue(cold('a|', {}));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      expect(subject.deleteRateTableMembers$).toBeObservable(
        hot('a', { a: LabEqActions.RateTableMembersDeleted({ ids: ['RateTableMemberId'] }) })
      );
    });

    it('should emit a RateTableMemberDeletedError action on failure', () => {
      actions = hot('a', { a: LabEqActions.RateTableMembersDelete({ ids: ['RateTableMember-id'] }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'deleteRateTableMembers').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.deleteRateTableMembers$.subscribe((result) =>
        expect(result.type).toEqual(LabEqActions.RateTableMembersDeleteError.type)
      );
    });
  });

  describe('addBaseRateColumn$', () => {
    it('should call addBaseRate() and dispatch BaseRateColumnAdded action when service returns valid result', () => {
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      const serviceStub = TestBed.inject(RateTableService);
      const labEqRateTable = new LabEqRateTableDto();
      labEqRateTable.id = '1';
      labEqRateTable.name = 'Test 1';

      jest.spyOn(serviceStub, 'addBaseRate').mockReturnValue(of(labEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.BaseRateColumnAdd({ rateTableId, payload: baseRateColumn }) });
      expect(effects.addBaseRateColumn$).toBeObservable(
        hot('-a-|', { a: LabEqActions.BaseRateColumnAdded({ payload: labEqRateTable }) })
      );
    });

    it('should call addBaseRate() and dispatch BaseRateColumnAddError action when service returns error', () => {
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      actions = hot('a', { a: LabEqActions.BaseRateColumnAdd({ rateTableId, payload: baseRateColumn }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'addBaseRate').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.addBaseRateColumn$.subscribe((result) =>
        expect(result).toEqual(
          LabEqActions.BaseRateColumnAddError({
            error: 'test-error',
            rateTableId,
            columnName: baseRateColumn.name,
            operation: 'add',
            rateType: 'base',
          })
        )
      );
    });

    it('should process rapid successive adds sequentially without cancelling in-flight requests', () => {
      const rateTableId = 'rt-1';
      const first = new BaseRateColumn();
      first.id = 'br-1';
      const second = new BaseRateColumn();
      second.id = 'br-2';

      const tableAfterFirst = new LabEqRateTableDto();
      tableAfterFirst.id = '1';
      const tableAfterSecond = new LabEqRateTableDto();
      tableAfterSecond.id = '2';

      const serviceStub = TestBed.inject(RateTableService);
      jest
        .spyOn(serviceStub, 'addBaseRate')
        .mockReturnValueOnce(cold('-x|', { x: tableAfterFirst }))
        .mockReturnValueOnce(cold('-y|', { y: tableAfterSecond }));

      actions = hot('-ab', {
        a: LabEqActions.BaseRateColumnAdd({ rateTableId, payload: first }),
        b: LabEqActions.BaseRateColumnAdd({ rateTableId, payload: second }),
      });

      expect(effects.addBaseRateColumn$).toBeObservable(
        hot('--x-y', {
          x: LabEqActions.BaseRateColumnAdded({ payload: tableAfterFirst }),
          y: LabEqActions.BaseRateColumnAdded({ payload: tableAfterSecond }),
        })
      );
    });
  });

  describe('removeBaseRateColumn$', () => {
    it('should call removeBaseRate() and dispatch BaseRateColumnRemoved action when service returns valid result', () => {
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      const serviceStub = TestBed.inject(RateTableService);
      const labEqRateTable = new LabEqRateTableDto();
      labEqRateTable.id = '1';
      labEqRateTable.name = 'Test 1';

      jest.spyOn(serviceStub, 'removeBaseRate').mockReturnValue(of(labEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.BaseRateColumnRemove({ rateTableId, payload: baseRateColumn }) });
      expect(effects.removeBaseRateColumn$).toBeObservable(
        hot('-a-|', { a: LabEqActions.BaseRateColumnRemoved({ payload: labEqRateTable }) })
      );
    });

    it('should call removeBaseRate() and dispatch BaseRateColumnRemoveError action when service returns error', () => {
      const rateTableId = 'rt-1';
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-1';
      baseRateColumn.name = 'br-name';

      actions = hot('a', { a: LabEqActions.BaseRateColumnRemove({ rateTableId, payload: baseRateColumn }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'removeBaseRate').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.removeBaseRateColumn$.subscribe((result) =>
        expect(result).toEqual(
          LabEqActions.BaseRateColumnRemoveError({
            error: 'test-error',
            rateTableId,
            columnName: baseRateColumn.name,
            operation: 'remove',
            rateType: 'base',
          })
        )
      );
    });

    it('should process rapid successive removes sequentially without cancelling in-flight requests', () => {
      const rateTableId = 'rt-1';
      const first = new BaseRateColumn();
      first.id = 'br-1';
      const second = new BaseRateColumn();
      second.id = 'br-2';

      const tableAfterFirst = new LabEqRateTableDto();
      tableAfterFirst.id = '1';
      const tableAfterSecond = new LabEqRateTableDto();
      tableAfterSecond.id = '2';

      const serviceStub = TestBed.inject(RateTableService);
      jest
        .spyOn(serviceStub, 'removeBaseRate')
        .mockReturnValueOnce(cold('-x|', { x: tableAfterFirst }))
        .mockReturnValueOnce(cold('-y|', { y: tableAfterSecond }));

      actions = hot('-ab', {
        a: LabEqActions.BaseRateColumnRemove({ rateTableId, payload: first }),
        b: LabEqActions.BaseRateColumnRemove({ rateTableId, payload: second }),
      });

      expect(effects.removeBaseRateColumn$).toBeObservable(
        hot('--x-y', {
          x: LabEqActions.BaseRateColumnRemoved({ payload: tableAfterFirst }),
          y: LabEqActions.BaseRateColumnRemoved({ payload: tableAfterSecond }),
        })
      );
    });
  });

  describe('addUserRateColumn$', () => {
    it('should call addUserRate() and dispatch UserRateColumnAdded action when service returns valid result', () => {
      const rateTableId = 'rt-1';
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'br-1';
      userRateColumn.name = 'br-name';

      const serviceStub = TestBed.inject(RateTableService);
      const labEqRateTable = new LabEqRateTableDto();
      labEqRateTable.id = '1';
      labEqRateTable.name = 'Test 1';

      jest.spyOn(serviceStub, 'addUserRate').mockReturnValue(of(labEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.UserRateColumnAdd({ rateTableId, payload: userRateColumn }) });
      expect(effects.addUserRateColumn$).toBeObservable(
        hot('-a-|', { a: LabEqActions.UserRateColumnAdded({ payload: labEqRateTable }) })
      );
    });

    it('should call addUserRate() and dispatch UserRateColumnAddError action when service returns error', () => {
      const rateTableId = 'rt-1';
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'br-1';
      userRateColumn.name = 'br-name';

      actions = hot('a', { a: LabEqActions.UserRateColumnAdd({ rateTableId, payload: userRateColumn }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'addUserRate').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.addUserRateColumn$.subscribe((result) =>
        expect(result).toEqual(
          LabEqActions.UserRateColumnAddError({
            error: 'test-error',
            rateTableId,
            columnName: userRateColumn.name,
            operation: 'add',
            rateType: 'user',
          })
        )
      );
    });

    it('should process rapid successive adds sequentially without cancelling in-flight requests', () => {
      const rateTableId = 'rt-1';
      const first = new UserRateColumn();
      first.id = 'ur-1';
      const second = new UserRateColumn();
      second.id = 'ur-2';

      const tableAfterFirst = new LabEqRateTableDto();
      tableAfterFirst.id = '1';
      const tableAfterSecond = new LabEqRateTableDto();
      tableAfterSecond.id = '2';

      const serviceStub = TestBed.inject(RateTableService);
      jest
        .spyOn(serviceStub, 'addUserRate')
        .mockReturnValueOnce(cold('-x|', { x: tableAfterFirst }))
        .mockReturnValueOnce(cold('-y|', { y: tableAfterSecond }));

      actions = hot('-ab', {
        a: LabEqActions.UserRateColumnAdd({ rateTableId, payload: first }),
        b: LabEqActions.UserRateColumnAdd({ rateTableId, payload: second }),
      });

      expect(effects.addUserRateColumn$).toBeObservable(
        hot('--x-y', {
          x: LabEqActions.UserRateColumnAdded({ payload: tableAfterFirst }),
          y: LabEqActions.UserRateColumnAdded({ payload: tableAfterSecond }),
        })
      );
    });
  });

  describe('removeUserRateColumn$', () => {
    it('should call removeUserRate() and dispatch UserRateColumnRemoved action when service returns valid result', () => {
      const rateTableId = 'rt-1';
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'br-1';
      userRateColumn.name = 'br-name';

      const serviceStub = TestBed.inject(RateTableService);
      const labEqRateTable = new LabEqRateTableDto();
      labEqRateTable.id = '1';
      labEqRateTable.name = 'Test 1';

      jest.spyOn(serviceStub, 'removeUserRate').mockReturnValue(of(labEqRateTable));
      actions = hot('-a-|', { a: LabEqActions.UserRateColumnRemove({ rateTableId, payload: userRateColumn }) });
      expect(effects.removeUserRateColumn$).toBeObservable(
        hot('-a-|', { a: LabEqActions.UserRateColumnRemoved({ payload: labEqRateTable }) })
      );
    });

    it('should call removeUserRate() and dispatch UserRateColumnRemoveError action when service returns error', () => {
      const rateTableId = 'rt-1';
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'br-1';
      userRateColumn.name = 'br-name';

      actions = hot('a', { a: LabEqActions.UserRateColumnRemove({ rateTableId, payload: userRateColumn }) });
      const serviceStub = TestBed.inject(RateTableService);
      jest.spyOn(serviceStub, 'removeUserRate').mockReturnValue(throwError('test-error'));
      const subject: LabEqDbsEffects = TestBed.inject(LabEqDbsEffects);
      subject.removeUserRateColumn$.subscribe((result) =>
        expect(result).toEqual(
          LabEqActions.UserRateColumnRemoveError({
            error: 'test-error',
            rateTableId,
            columnName: userRateColumn.name,
            operation: 'remove',
            rateType: 'user',
          })
        )
      );
    });

    it('should process rapid successive removes sequentially without cancelling in-flight requests', () => {
      const rateTableId = 'rt-1';
      const first = new UserRateColumn();
      first.id = 'ur-1';
      const second = new UserRateColumn();
      second.id = 'ur-2';

      const tableAfterFirst = new LabEqRateTableDto();
      tableAfterFirst.id = '1';
      const tableAfterSecond = new LabEqRateTableDto();
      tableAfterSecond.id = '2';

      const serviceStub = TestBed.inject(RateTableService);
      jest
        .spyOn(serviceStub, 'removeUserRate')
        .mockReturnValueOnce(cold('-x|', { x: tableAfterFirst }))
        .mockReturnValueOnce(cold('-y|', { y: tableAfterSecond }));

      actions = hot('-ab', {
        a: LabEqActions.UserRateColumnRemove({ rateTableId, payload: first }),
        b: LabEqActions.UserRateColumnRemove({ rateTableId, payload: second }),
      });

      expect(effects.removeUserRateColumn$).toBeObservable(
        hot('--x-y', {
          x: LabEqActions.UserRateColumnRemoved({ payload: tableAfterFirst }),
          y: LabEqActions.UserRateColumnRemoved({ payload: tableAfterSecond }),
        })
      );
    });
  });
});
