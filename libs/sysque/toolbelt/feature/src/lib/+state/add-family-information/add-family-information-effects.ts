/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ChangeFamilyInformationDialogDimensions, ChangeFamilyInformationDialogDimensionsSuccess, DeleteServiceType, DeleteServiceTypeSuccess, GetAddFamilyInformationDialogType, GetAddFamilyInformationDialogTypeSuccess, GetPdfLocationPath, GetPdfLocationPathSuccess, OpenPdfFile, OpenPdfFileSuccess, SaveFamilyInformationInXml, SaveFamilyInformationInXmlSuccess, SaveServiceType, SaveServiceTypeSuccess, SendClosePopupAction, SendClosePopupActionSuccess } from "./add-family-information-actions";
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

  getPdfLocationPath$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetPdfLocationPath),
      concatMap(() =>
        this.familyInformationService
          .getPdfLocationPath()
          .pipe(map((data) => data && GetPdfLocationPathSuccess({ response: data })))
      )
    );
  });

  openPdfFile$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(OpenPdfFile),
      concatMap((action) =>
        this.familyInformationService
          .openPdfFile(action.filePath)
          .pipe(map((data) => data && OpenPdfFileSuccess({ response: data })))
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

  saveServiceTypeAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(SaveServiceType),
      concatMap((action) =>
        this.familyInformationService
          .saveServiceType(action.serviceTypeToSave)
          .pipe(map((data) => data && SaveServiceTypeSuccess({ response: data })))
      )
    );
  });

  deleteServiceTypeAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(DeleteServiceType),
      concatMap((action) =>
        this.familyInformationService
          .deleteServiceType(action.serviceTypeToDelete)
          .pipe(map((data) => data && DeleteServiceTypeSuccess({ response: data })))
      )
    );
  });
}
