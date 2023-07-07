
import { Injectable } from '@angular/core';
import * as ManageContractorsActions from './manage-contractors.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { RelationshipManagerService } from '../services/relationship-manager.service';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { of } from 'rxjs';

@Injectable()
export class ManageContractorsEffects {

  getAllRelationships$ = createEffect(() =>
  this.actions$.pipe(
    ofType(ManageContractorsActions.loadAllRelationships),
    switchMap((action) =>
      this.relationshipMangerService.getRelationships(action.pageNumber, action.pageSize).pipe(
        map((relationships: Paginated<any>) => ManageContractorsActions.loadAllRelationshipsSuccess({ relationships })),
        catchError(() => {
          return of(ManageContractorsActions.loadAllRelationshipsFailure());
        })
      )
    )
  )
);


  constructor(private actions$: Actions, private relationshipMangerService: RelationshipManagerService) {}
}
