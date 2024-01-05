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
  UpdateSystemInfo,
  UpdateSystemInfoSuccess,
  getCategoryListAction,
  getCategoryListActionSuccess,
  getFittingsListAction,
  getFittingsListActionSuccess,
  sendClosePopupAction,
  sendClosePopupActionSuccess,
  sendPopupRoutingAction,
  sendPopupRoutingActionSuccess,
  InitializeRootPath,
  InitializeRootPathSuccess,
} from './toolbelt.actions';

import { BackendService, CurateSearchService, DataInitializerService } from '../../../../utils/src';
import { from } from 'rxjs';

@Injectable()
export class ToolbeltEffects {
  constructor(
    private readonly actions$: Actions,
    private dataInitializerService: DataInitializerService,
    private backendService: BackendService,
    private curateSearchService: CurateSearchService
  ) { }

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
      concatMap(() =>
        this.dataInitializerService
          .InitializeSystemInfo()
          .pipe(map((data) => InitializeSystemInfoSuccess({ systemInfo: data })))
      )
    );
  });

  UpdateSystemInfo$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(UpdateSystemInfo),
      concatMap(() =>
        this.dataInitializerService
          .UpdateSystemInfo()
          .pipe(map((data) => UpdateSystemInfoSuccess({ systemInfo: data })))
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
    console.log("SendPopupRoutingAction$ tooltip");
    
    return this.actions$.pipe(
      ofType(sendPopupRoutingAction),
      concatMap((action) =>
        this.backendService
          .sendPopupRouting(action.route, action.width, action.height)
          .pipe(map((data) => data && sendPopupRoutingActionSuccess({ response: data })))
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
      concatMap(() =>
        this.backendService
          .sendClosePopupAction()
          .pipe(map((data) => data && sendClosePopupActionSuccess({ response: data })))
      )
    );
  });

  RootPath$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeRootPath),
      concatMap(() =>
        this.dataInitializerService
          .InitializeRootPath()
          .pipe(map((data) => InitializeRootPathSuccess({ filePath: data })))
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
