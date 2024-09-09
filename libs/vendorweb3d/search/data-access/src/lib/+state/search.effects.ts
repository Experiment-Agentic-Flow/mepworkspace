import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { from, of } from 'rxjs';
import { SearchService } from '../services/search.service';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import localforage from 'localforage';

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
          map(nodes => SearchActions.loadTreeDataSuccess({ nodes })),
          catchError(error =>
            of(SearchActions.loadTreeDataFailure({ errorMessage: error.message }))
          )
        )
      )
    )
  );

  // loadNodes$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(SearchActions.loadNodes),
  //     switchMap(({ parentName }) => {
  //       const key = parentName ? parentName : 'root';
  //       return from(localforage.getItem<TreeNode[]>(key)).pipe(
  //         map((nodes) => SearchActions.loadNodesSuccess({ parentName, nodes })),
  //         catchError((error) => of(SearchActions.loadNodesFailure({ errorMessage: error.message })))
  //       );
  //     })
  //   )
  // );



  // loadSelectedSchedule$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType('[App] Load'),
  //     switchMap(() =>
  //       from(localforage.getItem<string>('selectedSchedulePath')).pipe(
  //         filter(path => !!path),
  //         map(path => selectSchedule({ path }))
  //       )
  //     )
  //   )
  // );
}
