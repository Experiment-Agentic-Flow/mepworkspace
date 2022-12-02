import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, map, mapTo, mergeMap, switchMap } from 'rxjs/operators';
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import { DatabaseService } from '../services/databases.service';
import { CrewService } from '../services/crew.service';
import * as LabEqActions from './labeqdb.actions';
import { of } from 'rxjs';
import { LabEqTradeService } from '../services/labeqtrade.service';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';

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

  updateTrade$ = createEffect(()=>
  this.actions$.pipe(
    ofType(LabEqActions.TradeUpdate),
    switchMap((_action)=>{
      return this.tradeService.updateTrade<LabEqTradeDto>(_action.payload).pipe(
        map((data)=>{
          return LabEqActions.TradeUpdated({payload: data});
        }),
        catchError((error)=>{
          return of(LabEqActions.TradeUpdateError(error));
        })
      )
    })
  ));
  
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
  ));
  
/** ********************************************************************* ******************
|   *                    CREW EFFECTS IMPLEMENTATION STARTS                            *   |
*** ********************************************************************* *****************/

  loadLabEqCrew$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.LoadLabEqCrews),
    switchMap((_action) => {
      return this.crewService.getLabEqDbCrews(_action.payload).pipe(
        map((data) => {
          return LabEqActions.LabEqCrewLoaded({ payload: data });
        }),
        catchError((error) => {
          return of(LabEqActions.LabEqCrewLoadError(error));
        })
      );
    })
  )
  );

  createLabEqCrew$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.CreateLabEqCrew),
    switchMap((_action) => {
      return this.crewService.createLabEqCrew(_action.payload).pipe(
        map((data) => {
          return LabEqActions.LabEqCrewCreated({ payload: data });
        }),
        catchError((error) => {
          return of(LabEqActions.LabEqCrewCreateError(error));
        })
      );
    })
  )
  );

  updateLabEqCrew$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.LabEqCrewUpdate),
    switchMap((_action) => {
      return this.crewService.updateLabEqCrew<LabEqCrewDto>(_action.payload).pipe(
        map((data) => {
          return LabEqActions.LabEqCrewUpdated({ payload: data });
        }),
        catchError((error) => {
          return of(LabEqActions.LabEqCrewUpdateError(error));
        })
      );
    })
  )
  );

  deleteLabEqCrew$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.LabEqCrewDelete),
    switchMap((_action) => {
      return this.crewService.deleteLabEqCrewByID(_action.id).pipe(
        map((data) => {
          return LabEqActions.LabEqCrewDeleted({ id: _action.id });
        }),
        catchError((error) => {
          return of(LabEqActions.LabEqCrewDeleteError(error));
        })
      );
    })
  )
  );
/** ********************************************************************* *****************
|   *                    CREW EFFECTS IMPLEMENTATION END                              *   |
*** ********************************************************************* ****************/ 

  constructor(
    private actions$: Actions,
    private databaseService: DatabaseService,
    private tradeService: LabEqTradeService,
    private crewService: CrewService
  ) { }
}
