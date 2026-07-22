import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';
import { DatabaseService } from '../services/databases.service';
import { CrewService } from '../services/crew.service';
import { BlendedRateTableService } from '../services/blendedRateTable.service';
import * as LabEqActions from './labeqdb.actions';
import { of } from 'rxjs';
import { LabEqTradeService } from '../services/labeqtrade.service';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { RateTableService } from '../services/ratetable.service';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';

@Injectable()
export class LabEqDbsEffects {
  loadLabEqDbs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadLabEqDbs),
      switchMap((_action) => {
        return this.databaseService.getRateTableDbs().pipe(
          map((data) => {
            return LabEqActions.LabEqDbsLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbsLoadError(error));
          })
        );
      })
    )
  );

  createLabEqDb$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateLabEqDb),
      switchMap((_action) => {
        return this.databaseService.createRateTableDb(_action.payload).pipe(
          map((data) => {
            return LabEqActions.LabEqDbCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbCreateError(error));
          })
        );
      })
    )
  );

  updateLabEqDb$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LabEqDbUpdate),
      switchMap((_action) => {
        return this.databaseService.updateRateTableDb<LabEqDbDto>(_action.payload).pipe(
          map((data) => {
            return LabEqActions.LabEqDbUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbUpdateError(error));
          })
        );
      })
    )
  );

  deleteLabEqDb$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LabEqDbDelete),
      switchMap((_action) => {
        return this.databaseService.deleteRateTableDb(_action.id).pipe(
          map((data) => {
            return LabEqActions.LabEqDbDeleted({ id: _action.id });
          }),
          catchError((error) => {
            return of(LabEqActions.LabEqDbDeleteError(error));
          })
        );
      })
    )
  );

  loadTrades$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadTrades),
      switchMap((_action) => {
        return this.tradeService.getDbTrades(_action.payload).pipe(
          map((data) => {
            return LabEqActions.TradesLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.TradesLoadError(error));
          })
        );
      })
    )
  );

  createTrade$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateTrade),
      switchMap((_action) => {
        return this.tradeService.createTrade(_action.payload).pipe(
          map((data) => {
            return LabEqActions.TradeCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.TradeCreateError(error));
          })
        );
      })
    )
  );

  updateTrade$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.TradeUpdate),
      switchMap((_action) => {
        return this.tradeService.updateTrade<LabEqTradeDto>(_action.payload).pipe(
          map((data) => {
            return LabEqActions.TradeUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.TradeUpdateError(error));
          })
        );
      })
    )
  );

  deleteTrade$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.TradeDelete),
      switchMap((_action) => {
        return this.tradeService.deleteTrade(_action.id).pipe(
          map((data) => {
            return LabEqActions.TradeDeleted({ id: _action.id });
          }),
          catchError((error) => {
            return of(LabEqActions.TradeDeleteError(error));
          })
        );
      })
    )
  );

  loadLabEqCrew$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadCrews),
      switchMap((_action) => {
        return this.crewService.getDbCrews(_action.payload).pipe(
          map((data) => {
            return LabEqActions.CrewsLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.CrewLoadError(error));
          })
        );
      })
    )
  );

  createCrew$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateCrew),
      switchMap((_action) => {
        return this.crewService.createCrew(_action.payload).pipe(
          map((data) => {
            return LabEqActions.CrewCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.CrewCreateError(error));
          })
        );
      })
    )
  );

  updateCrew$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CrewUpdate),
      switchMap((_action) => {
        return this.crewService.updateCrew<LabEqCrewDto>(_action.payload).pipe(
          map((data) => {
            return LabEqActions.CrewUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.CrewUpdateError(error));
          })
        );
      })
    )
  );

  deleteCrew$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CrewDelete),
      switchMap((_action) => {
        return this.crewService.deleteCrewByID(_action.id).pipe(
          map((data) => {
            return LabEqActions.CrewDeleted({ id: _action.id });
          }),
          catchError((error) => {
            return of(LabEqActions.CrewDeleteError(error));
          })
        );
      })
    )
  );

  //BlendedRateTable
  loadBlendedRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadBlendedRateTable),
      switchMap((_action) => {
        return this.blendedRateTableService.getDbBlendedRateTables(_action.payload).pipe(
          map((data) => {
            return LabEqActions.BlendedRateTablesLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.BlendedRateTableLoadError(error));
          })
        );
      })
    )
  );

  createBlendedRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateBlendedRateTable),
      switchMap((_action) => {
        return this.blendedRateTableService.createBlendRateTable(_action.payload).pipe(
          map((data) => {
            return LabEqActions.BlendedRateTableCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.BlendedRateTableCreateError(error));
          })
        );
      })
    )
  );

  updateBlendedRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.BlendedRateTableUpdate),
      switchMap((_action) => {
        return this.blendedRateTableService.updateBlendedRateTable<LabEqBlendedRateTableDto>(_action.payload).pipe(
          map((data) => {
            return LabEqActions.BlendedRateTableUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.BlendedRateTableUpdateError(error));
          })
        );
      })
    )
  );

  deleteBlendedRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.BlendedRateTableDelete),
      switchMap((_action) => {
        return this.blendedRateTableService.deleteBlendedRateTable(_action.id).pipe(
          map((data) => {
            return LabEqActions.BlendedRateTableDeleted({ id: _action.id });
          }),
          catchError((error) => {
            return of(LabEqActions.BlendedRateTableDeleteError(error));
          })
        );
      })
    )
  );

  //Ratetable
  loadLabEqRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadRateTables),
      switchMap((_action) => {
        return this.rateTableService.getDbRateTables(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RateTablesLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTablesLoadError(error));
          })
        );
      })
    )
  );

  createRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateRateTable),
      switchMap((_action) => {
        return this.rateTableService.createRateTable(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RateTableCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTableCreateError(error));
          })
        );
      })
    )
  );

  updateRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.RateTableUpdate),
      switchMap((_action) => {
        return this.rateTableService.updateRateTable<LabEqRateTableDto>(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RateTableUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTableUpdateError(error));
          })
        );
      })
    )
  );

  deleteRateTable$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.RateTableDelete),
      switchMap((_action) => {
        return this.rateTableService.deleteRateTable(_action.id).pipe(
          map((data) => {
            return LabEqActions.RateTableDeleted({ id: _action.id });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTableDeleteError(error));
          })
        );
      })
    )
  );

  //RateTableMembers
  loadRateTableMembers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadRateTableMembers),
      switchMap((_action) => {
        return this.rateTableService.getRateTableMembersByTableId(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RateTableMembersLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTableMembersLoadError(error));
          })
        );
      })
    )
  );

  createRateTableMember$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateRateTableMember),
      switchMap((_action) => {
        return this.rateTableService.createRateTableMember(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RateTableMemberCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTableMemberCreateError(error));
          })
        );
      })
    )
  );

  updateRateTableMember$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.RateTableMemberUpdate),
      switchMap((_action) => {
        return this.rateTableService.updateRateTableMember<LabEqRateTableMemberDto>(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RateTableMemberUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTableMemberUpdateError(error));
          })
        );
      })
    )
  );

  deleteRateTableMembers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.RateTableMembersDelete),
      switchMap((_action) => {
        return this.rateTableService.deleteRateTableMembers(_action.ids).pipe(
          map((data) => {
            return LabEqActions.RateTableMembersDeleted({ ids: _action.ids });
          }),
          catchError((error) => {
            return of(LabEqActions.RateTableMembersDeleteError(error));
          })
        );
      })
    )
  );

  // BaseRateColumn
  addBaseRateColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.BaseRateColumnAdd),
      // concatMap (not switchMap): rapid successive adds must all reach the backend;
      // switchMap cancelled the in-flight AddBaseRate POST, dropping columns.
      concatMap((_action) => {
        return this.rateTableService.addBaseRate(_action.rateTableId, _action.payload).pipe(
          map((data) => {
            return LabEqActions.BaseRateColumnAdded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.BaseRateColumnAddError({ error }));
          })
        );
      })
    )
  );

  removeBaseRateColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.BaseRateColumnRemove),
      // concatMap (not switchMap): rapid successive deletes must all reach the backend;
      // switchMap cancelled the in-flight RemoveBaseRate POST, desyncing grid and server.
      concatMap((_action) => {
        return this.rateTableService.removeBaseRate(_action.rateTableId, _action.payload).pipe(
          map((data) => {
            return LabEqActions.BaseRateColumnRemoved({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.BaseRateColumnRemoveError({ error }));
          })
        );
      })
    )
  );

  // UserRateColumn
  addUserRateColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.UserRateColumnAdd),
      concatMap((_action) => {
        return this.rateTableService.addUserRate(_action.rateTableId, _action.payload).pipe(
          map((data) => {
            return LabEqActions.UserRateColumnAdded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.UserRateColumnAddError({ error }));
          })
        );
      })
    )
  );

  removeUserRateColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.UserRateColumnRemove),
      concatMap((_action) => {
        return this.rateTableService.removeUserRate(_action.rateTableId, _action.payload).pipe(
          map((data) => {
            return LabEqActions.UserRateColumnRemoved({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.UserRateColumnRemoveError({ error }));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private databaseService: DatabaseService,
    private tradeService: LabEqTradeService,
    private crewService: CrewService,
    private blendedRateTableService: BlendedRateTableService,
    private rateTableService: RateTableService
  ) {}
}
