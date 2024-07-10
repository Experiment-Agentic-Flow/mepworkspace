/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";

import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ApplyData, ApplyDataSuccess, GetAnnotationSettingsFromXMLFile, GetAnnotationSettingsFromXMLFileSuccess, GetDisplayUnits, GetDisplayUnitsSuccess, GetTagLocationPath, GetTagLocationPathSuccess, IsCurrentSelectionValid, IsCurrentSelectionValidSuccess, SaveAnnotationSettingsToXmlFile, SaveAnnotationSettingsToXmlFileSuccess } from "./annotation-settings-actions";
import { concatMap, map } from "rxjs";
import { AnnotationSettingsService } from '../../../../../utils/src/lib/sysque-backend/annotation-settings.service';

@Injectable()
export class AnnotationSettingsEffects {
  constructor(private readonly actions$: Actions, private annotationSettingService: AnnotationSettingsService) { }

    getAnnotationSettings$ = createEffect(() => {
        return this.actions$.pipe(
        ofType(GetAnnotationSettingsFromXMLFile),
        concatMap(() =>
            this.annotationSettingService
            .getAnnotationSettings()
            .pipe(map((data) => data && GetAnnotationSettingsFromXMLFileSuccess({ response: data })))
        )
        );
    });

    saveAnnotationSettings$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(SaveAnnotationSettingsToXmlFile),
            concatMap((action) =>
                this.annotationSettingService
                .saveAnnotationSettings(action.annotationSettings)
                .pipe(map((data) => data && SaveAnnotationSettingsToXmlFileSuccess({response: data})))
            )
            );
    });

     getDisplayUnits$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(GetDisplayUnits),
            concatMap(() =>
                this.annotationSettingService
                .getDisplayUnits()
                .pipe(map((data) => data && GetDisplayUnitsSuccess({ response: data })))
            )
        );
     });

    getTagLocationPath$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(GetTagLocationPath),
            concatMap(() =>
                this.annotationSettingService
                .getTagLocationPath()
                .pipe(map((data) => data && GetTagLocationPathSuccess({ response: data })))
            )
        );
    });

    getIsCurrentSelectionValid$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(IsCurrentSelectionValid),
            concatMap(() =>
                this.annotationSettingService
                .isCurrentSelectionValid()
                .pipe(map((data) => data && IsCurrentSelectionValidSuccess({ response: data })))
            )
        );
    });

    applyData$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(ApplyData),
            concatMap((action) =>
                this.annotationSettingService
                .applyData(action.selectedTab)
                .pipe(map((data) => data && ApplyDataSuccess({ response: data })))
            )
        );
    });
}