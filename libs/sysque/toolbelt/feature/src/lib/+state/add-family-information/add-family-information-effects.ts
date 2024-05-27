/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ChangeFamilyInformationDialogDimensions, ChangeFamilyInformationDialogDimensionsSuccess, GetAddFamilyInformationDialogType, GetAddFamilyInformationDialogTypeSuccess, SaveFamilyInformationInXml, SaveFamilyInformationInXmlSuccess, SaveJunctionBoxFamilyInformationInXml, SaveJunctionBoxFamilyInformationInXmlSuccess, SendClosePopupAction, SendClosePopupActionSuccess } from "./add-family-information-actions";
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

     saveFamilyInformationInXml$ = createEffect(() => {
        return this.actions$.pipe(
        ofType(SaveFamilyInformationInXml),
        concatMap((action) =>
            this.familyInformationService
            .saveFamilyInformationInXml(action.item)
            .pipe(map((data) => SaveFamilyInformationInXmlSuccess({ response: data })))
        )
        );
    });

    saveJunctionBoxFamilyInformationInXml$ = createEffect(() => {
      return this.actions$.pipe(
      ofType(SaveJunctionBoxFamilyInformationInXml),
      concatMap((action) =>
          this.familyInformationService
          .saveJunctionBoxFamilyInformationInXml(action.item)
          .pipe(map((data) => SaveJunctionBoxFamilyInformationInXmlSuccess({ response: data })))
      )
      );
  });

    changeDialogDimensions$ = createEffect(() => {
      return this.actions$.pipe(
        ofType(ChangeFamilyInformationDialogDimensions),
        concatMap((action) =>
          this.familyInformationService
            .changeDialogDimensions(action.height)
            .pipe(map((data) => data && ChangeFamilyInformationDialogDimensionsSuccess({ response: data })))
        )
      );
    });

    sendClosePopupAction$ = createEffect(() => {
        return this.actions$.pipe(
          ofType(SendClosePopupAction),
          concatMap(() =>
            this.familyInformationService
              .sendClosePopupAction()
              .pipe(map((data) => data && SendClosePopupActionSuccess({ response: data })))
          )
        );
      });
}