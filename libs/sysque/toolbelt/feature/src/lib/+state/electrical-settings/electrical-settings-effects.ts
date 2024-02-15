/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { concatMap, map } from "rxjs/operators";
import { BackendService } from '../../../../../utils/src';
import { ApplyPreferences, ApplyPreferencesSuccess, GetElectricalShortcutsModifiersInformation, GetElectricalShortcutsModifiersInformationSuccess, GetElectricalSystemsInformation, GetElectricalSystemsInformationSuccess, GetInvalidShortcuts, GetInvalidShortcutsSuccess } from "./electrical-settings-actions";
import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { of } from "rxjs";

@Injectable()
export class ElectricalSettingsEffects {
    constructor(private readonly actions$: Actions, private backendService: BackendService) {}
    GetElectricalSystemsInformation$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(GetElectricalSystemsInformation),
            concatMap(() =>
                this.backendService
                    .getElectricalSystemsInformation()
                    .pipe(map((data) => GetElectricalSystemsInformationSuccess({ electricalInformation: data })))
            )
        );
    });

    GetElectricalShortcutsModifiersInformation$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(GetElectricalShortcutsModifiersInformation),
            concatMap(() =>
                this.backendService
                    .getElectricalShortcutsModifiersInformation()
                    .pipe(map((data) => GetElectricalShortcutsModifiersInformationSuccess({ shortcuts: data })))
            )
        );
    });

    GetInvalidShortcuts$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(GetInvalidShortcuts),
            concatMap((action) =>
                this.backendService
                    .onApplyClick(action.electricalSettings)
                    .pipe(map((data) => GetInvalidShortcutsSuccess({ invalidShortcuts: data })))
            )
        );
    });

    ApplyPreferences$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(ApplyPreferences),
            concatMap((action) =>
                of(this.backendService
                    .onApplyPreferencesClick(action.electricalSettings))
                    .pipe(map(() => ApplyPreferencesSuccess()))
            )
        );
    });
}