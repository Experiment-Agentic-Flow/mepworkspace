import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ApplyIdClick, ApplyIdClickSuccess, ChangeDialogDimensions, ChangeDialogDimensionsSuccess, ValidateSelection, ValidateSelectionSuccess } from "./apply-id-actions";
import { concatMap, map } from "rxjs/operators";
import { BackendService } from '../../../../utils/src/lib/sysque-backend/backend.service';

@Injectable()
export class ApplyIdEffects {
constructor(private readonly actions$: Actions,  private backendService: BackendService) {}

changeDialogDimensions$ = createEffect(() => {
    return this.actions$.pipe(
     ofType(ChangeDialogDimensions),
     concatMap((action) => 
        this.backendService
        .changeDialogDimensions(action.width, action.height)
        .pipe(map((data) => data && ChangeDialogDimensionsSuccess({ response:data })))
        )
        );
      });

validateSelection$ = createEffect(() => {
    return this.actions$.pipe(
     ofType(ValidateSelection),
     concatMap((action) => 
        this.backendService
        .validateSelection()
        .pipe(map((data) => data && ValidateSelectionSuccess({ response:data })))
        )
        );
      });

applyButtonClick$ = createEffect(() => {
    return this.actions$.pipe(
     ofType(ApplyIdClick),
     concatMap((action) => 
        this.backendService
        .applyButtonClick(action.id)
        .pipe(map((data) => data && ApplyIdClickSuccess({ response:data })))
        )
        );
      });
}