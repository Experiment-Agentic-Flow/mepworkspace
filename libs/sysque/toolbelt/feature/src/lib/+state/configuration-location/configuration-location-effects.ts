/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { GetFolderPath, GetFolderPathSuccess } from "./configuration-location-actions";
import { concatMap, map } from "rxjs/operators";
import { DataInitializerService } from '../../../../../utils/src';

@Injectable()
export class ConfigurationLocationEffects {
    constructor(private readonly actions$: Actions, private dataInitializerService: DataInitializerService) { }

    GetFolderPath$ = createEffect(() => {
        return this.actions$.pipe(
            ofType(GetFolderPath),
            concatMap(() =>
                this.dataInitializerService
                    .GetFolderPath()
                    .pipe(map((data) => GetFolderPathSuccess({ folderPath: data[0], statusCode: data[1] })))
            )
        );
    });
}