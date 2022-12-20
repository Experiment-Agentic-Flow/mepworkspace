import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { catchError, map, mapTo, mergeMap, switchMap } from 'rxjs/operators';
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import { DatabaseService } from '../services/databases.service';
import { CrewService } from '../services/crew.service';
import { BlendedRateTableService } from '../services/blendedRateTable.service';
import * as LabEqActions from './labeqdb.actions';
import { of } from 'rxjs';
import { LabEqTradeService } from '../services/labeqtrade.service';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { RatetableService } from '../services/ratetable.service';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';
import { LabEqRateTableDto } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';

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
          return LabEqActions.BlendedRateTableLoaded({ payload: data });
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
  loadLabEqRatetable$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.LoadRatetables),
    switchMap((_action) => {
      return this.ratetableService.getDbRatetables(_action.payload).pipe(
        map((data) => {
          return LabEqActions.RatetablesLoaded({ payload: data });
        }),
        catchError((error) => {
          return of(LabEqActions.RatetablesLoadError(error));
        })
      );
    })
  )
  );

  createRatetable$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.CreateRatetable),
    switchMap((_action) => {
      return this.ratetableService.createRatetable(_action.payload).pipe(
        map((data) => {
          return LabEqActions.RatetableCreated({ payload: data });
        }),
        catchError((error) => {
          return of(LabEqActions.RatetableCreateError(error));
        })
      );
    })
  )
  );

  updateRatetable$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.RatetableUpdate),
    switchMap((_action) => {
      return this.ratetableService.updateRatetable<LabEqRateTableDto>(_action.payload).pipe(
        map((data) => {
          return LabEqActions.RatetableUpdated({ payload: data });
        }),
        catchError((error) => {
          return of(LabEqActions.RatetableUpdateError(error));
        })
      );
    })
  )
  );

  deleteRatetable$ = createEffect(() =>
  this.actions$.pipe(
    ofType(LabEqActions.RatetableDelete),
    switchMap((_action) => {
      return this.ratetableService.deleteRatetable(_action.id).pipe(
        map((data) => {
          return LabEqActions.RatetableDeleted({ id: _action.id });
        }),
        catchError((error) => {
          return of(LabEqActions.RatetableDeleteError(error));
        })
      );
    })
  )
  ); 

  //RatetableMembers
  loadLabEqRatetableMembers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.LoadRatetableMembers),
      switchMap((_action) => {
        return this.ratetableService.getRateTableMembersByTableId(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RatetableMembersLoaded({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RatetableMembersLoadError(error));
          })
        );
      })
    )
  );

  createRatetableMember$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.CreateRatetableMembers),
      switchMap((_action) => {
        return this.ratetableService.createRatetableMember(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RatetableMembersCreated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RatetableMembersCreateError(error));
          })
        );
      })
    )
  );

  updateRatetableMember$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.RatetableMembersUpdate),
      switchMap((_action) => {
        return this.ratetableService.updateRatetableMember<LabEqRateTableMemberDto>(_action.payload).pipe(
          map((data) => {
            return LabEqActions.RatetableMembersUpdated({ payload: data });
          }),
          catchError((error) => {
            return of(LabEqActions.RatetableMembersUpdateError(error));
          })
        );
      })
    )
  );

  deleteRatetableMembers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LabEqActions.RatetableMembersDelete),
      switchMap((_action) => {
        return this.ratetableService.deleteRatetableMembers(_action.ids).pipe(
          map((data) => {
            return LabEqActions.RatetableMembersDeleted({ ids: _action.ids });
          }),
          catchError((error) => {
            return of(LabEqActions.RatetableMembersDeleteError(error));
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
    private ratetableService: RatetableService
  ) { }
}
