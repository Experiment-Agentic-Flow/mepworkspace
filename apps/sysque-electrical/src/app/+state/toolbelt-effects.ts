import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map } from 'rxjs/operators';
import {
  InitializeHangerSpecifications,
  InitializeHangerSpecificationsSuccess,
  InitializeSystemDef,
  InitializeSystemDefSuccess,
  InitializeToolbeltAccordionGroups,
  InitializeToolbeltAccordionGroupsSuccess,
} from './toolbelt.actions';

import { DataInitializerService } from '../../../../../libs/sysque/toolbelt/utils/src';

@Injectable()
export class ToolbeltEffects {
  constructor(private readonly actions$: Actions, private dataInitializerService: DataInitializerService) {}

  InitializeToolbeltAccordionGroups = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeToolbeltAccordionGroups),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeToolbeltAccordionGroupsFromJson()
          .pipe(map((data) => InitializeToolbeltAccordionGroupsSuccess({ accordionGroups: data })))
      )
    );
  });

  InitializeSystemDefFromJson$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeSystemDef),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeSystemDefFromJson()
          .pipe(map((data) => InitializeSystemDefSuccess({ systemDef: data })))
      )
    );
  });

  InitializeHangerSpecifications$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeHangerSpecifications),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeHangerSpecificationFromJson()
          .pipe(map((data) => InitializeHangerSpecificationsSuccess({ hangerSpecifications: data })))
      )
    );
  });
}
