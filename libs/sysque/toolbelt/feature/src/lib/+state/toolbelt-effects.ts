import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map } from 'rxjs/operators';
import {
  GetFolderPath,
  GetFolderPathSuccess,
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
  getCurateSearchOptionsAction,
  getCurateSearchOptionsActionSuccess,
  searchForCurateSearchAction,
  searchForCurateSearchActionSuccess,
  getFittingsListAction,
  getFittingsListActionSuccess,
  sendClosePopupAction,
  sendClosePopupActionSuccess,
  sendPopupRoutingAction,
  sendPopupRoutingActionSuccess,
  InitializeRootPath,
  InitializeRootPathSuccess,
  UpdateRootPath,
  GetTreeViewRootDirectory,
  GetTreeViewRootDirectorySucces,
  UpdateTreeViewNodeOnExpansionChanged,
  UpdateTreeViewNodeOnExpansionChangedSuccess,
  GetResultInformationFromTreeViewFolder,
  GetResultInformationFromTreeViewFolderSuccess,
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

  searchForCurateSearchAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(searchForCurateSearchAction),
      concatMap((action) =>
        from(this.curateSearchService.getFittingDataByQuery(action.query, action.resetIndex)).pipe(
          map(
            (data) =>
              data &&
              searchForCurateSearchActionSuccess({
                response: data,
                lastCurateSearchQuery: action.query,
                resetIndex: action.resetIndex,
              })
          )
        )
      )
    );
  });

  getResultInformationFromTreeViewFolderItemsAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetResultInformationFromTreeViewFolder),
      concatMap((action) =>
        from(this.curateSearchService
          .getResultInformationFromTreeViewFolderItems(action.treeViewItems))
          .pipe(map((data) => data && GetResultInformationFromTreeViewFolderSuccess({ resultInformation: data })))
      )
    )
  });

  getCurateSearchOptionsAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(getCurateSearchOptionsAction),
      concatMap(() =>
        this.curateSearchService
          .getCurateSearchOption()
          .pipe(map((data) => data && getCurateSearchOptionsActionSuccess({ response: data })))
      )
    );
  });

  RootPath$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(InitializeRootPath),
      concatMap((action) =>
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

  GetTreeViewRootDirectory$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetTreeViewRootDirectory),
      concatMap((action) =>
        this.backendService
          .getTreeViewRootDirectory()
          .pipe(map((data) => GetTreeViewRootDirectorySucces({ response: data })))
      )
    );
  });

  UpdateTreeViewNodeOnExpansionChanged$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(UpdateTreeViewNodeOnExpansionChanged),
      concatMap((action) =>
        this.backendService
          .updateTreeViewNodeOnExpansionChanged(action.treeViewItem)
          .pipe(map((data) => UpdateTreeViewNodeOnExpansionChangedSuccess({ updatedTreeViewItem: data })))
      )
    );
  });
}
