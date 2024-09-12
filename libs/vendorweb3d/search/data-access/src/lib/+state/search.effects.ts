import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { SearchService } from '../services/search.service';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';

@Injectable()
export class Vendorweb3dSearchEffects {
  constructor(
    protected actions$: Actions,
    protected searchFacade: Vendorweb3dSearchFacade,
    protected searchService: SearchService
  ) {}

  loadTreeData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadTreeData),
      switchMap(() =>
        this.searchService.getTree().pipe(
          map((nodes) => SearchActions.loadTreeDataSuccess({ nodes })),
          catchError((error) => of(SearchActions.loadTreeDataFailure({ errorMessage: error })))
        )
      )
    )
  );

  loadSelectedSchedule$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.loadMaterialSchedule),
      switchMap((action) =>
        this.searchService.getScheduleDataById(action.id).pipe(
          map((schedule) => SearchActions.loadMaterialScheduleSuccess({ schedule })),
          catchError((error) => of(SearchActions.loadMaterialScheduleFailure({ errorMessage: error })))
        )
      )
    )
  );
}
