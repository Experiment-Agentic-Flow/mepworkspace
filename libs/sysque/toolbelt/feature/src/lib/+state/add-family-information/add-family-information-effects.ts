/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { GetAddFamilyInformationDialogType, GetAddFamilyInformationDialogTypeSuccess } from "./add-family-information-actions";
import { concatMap, map } from "rxjs";
import { FamilyInformationService } from '../../../../../utils/src/lib/sysque-backend/family-information.service';

@Injectable()
export class FamilyInformationEffects {
    constructor(private actions$: Actions, private familyInformationService: FamilyInformationService) { }

    getAddFamilyInformationDialogType$ = createEffect(() => {
        return this.actions$.pipe(
        ofType(GetAddFamilyInformationDialogType),
        concatMap((action) =>
            this.familyInformationService
            .getAddFamilyInformationDialogType(action.data)
            .pipe(map((data) => data && GetAddFamilyInformationDialogTypeSuccess({ response: data })))
        )
        );
    });
}