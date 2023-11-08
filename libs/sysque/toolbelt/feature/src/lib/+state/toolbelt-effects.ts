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
  sendClosePopupAction,
  sendClosePopupActionSuccess,
  sendPopupRoutingAction,
  sendPopupRoutingActionSuccess,
} from './toolbelt.actions';

import { BackendService, DataInitializerService } from '../../../../utils/src';

@Injectable()
export class ToolbeltEffects {
  constructor(private readonly actions$: Actions, private dataInitializerService: DataInitializerService, private backendService: BackendService) {}

  InitializeToolbeltAccordionGroups = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeToolbeltAccordionGroups),
      concatMap(() =>
        this.dataInitializerService
          .InitializeToolbeltAccordionGroupsFromJson()
          .pipe(map((data) => InitializeToolbeltAccordionGroupsSuccess({ accordionGroups: data })))
      )
    );
  });

  InitializeSystemDefFromJson$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeSystemDef),
      concatMap(() =>
        this.dataInitializerService
          .InitializeSystemDefFromJson()
          .pipe(map((data) => InitializeSystemDefSuccess({ systemDef: data })))
      )
    );
  });

  InitializeHangerSpecifications$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeHangerSpecifications),
      concatMap(() =>
        this.dataInitializerService
          .InitializeHangerSpecificationFromJson()
          .pipe(map((data) => InitializeHangerSpecificationsSuccess({ hangerSpecifications: data })))
      )
    );
  });

  SendPopupRoutingAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(sendPopupRoutingAction),
      concatMap((action) =>
        this.backendService
          .sendPopupRouting(action.route, action.width, action.height)
          .pipe(map((data) => data && sendPopupRoutingActionSuccess({response: data})))
          )
        );
      });


      SendClosePopupAction$ = createEffect(() => {
        return this.actions$.pipe(
          ofType(sendClosePopupAction),
          concatMap((action) =>
            this.backendService
              .sendClosePopupAction()
              .pipe(map((data) => data && sendClosePopupActionSuccess({response: data})))
              )
            );
          });
}
