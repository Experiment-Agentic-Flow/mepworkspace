import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map } from 'rxjs/operators';
import {
  InitializeHangerSpecifications,
  InitializeHangerSpecificationsSuccess,
  InitializeSystemInfo,
  InitializeSystemInfoSuccess,
  InitializeToolbeltAccordionGroups,
  InitializeToolbeltAccordionGroupsSuccess,
  getCategoryListAction,
  getCategoryListActionSuccess,
  getFittingsListAction,
  getFittingsListActionSuccess,
  sendClosePopupAction,
  sendClosePopupActionSuccess,
  sendPopupRoutingAction,
  sendPopupRoutingActionSuccess,
} from './toolbelt.actions';

import { BackendService, DataInitializerService } from '../../../../utils/src';

@Injectable()
export class ToolbeltEffects {
  constructor(
    private readonly actions$: Actions,
    private dataInitializerService: DataInitializerService,
    private backendService: BackendService
  ) {}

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

  InitializeSystemInfo$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeSystemInfo),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeSystemInfo()
          .pipe(map((data) => InitializeSystemInfoSuccess({ systemInfo: data })))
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

  CategoryListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(getCategoryListAction),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeCategoryList(action.systemName)
          .pipe(map((data) => data && getCategoryListActionSuccess({ categoryList: data })))
      )
    );
  });

  SendClosePopupAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(sendClosePopupAction),
      concatMap((action) =>
        this.backendService
          .sendClosePopupAction()
          .pipe(map((data) => data && sendClosePopupActionSuccess({ response: data })))
      )
    );
  });

  FittingsListAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(getFittingsListAction),
      concatMap((action) =>
        this.dataInitializerService
          .InitializeFittingsList(action.systemName, action.category)
          .pipe(map((data) => data && getFittingsListActionSuccess({ fittingsList: data })))
      )
    );
  });
}
