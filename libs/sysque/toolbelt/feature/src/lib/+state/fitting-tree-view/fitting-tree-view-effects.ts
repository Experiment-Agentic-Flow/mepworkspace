/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, map } from 'rxjs/operators';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { CurateSearchService } from '../../../../../utils/src/lib/sysque-backend/curate-search.service';
import { from } from 'rxjs';
import {
  GetResultInformationFromTreeViewFolder,
  GetResultInformationFromTreeViewFolderSuccess,
  GetTreeViewRootDirectory,
  GetTreeViewRootDirectorySucces,
} from './fitting-tree-view-actions';

@Injectable()
export class FittingTreeViewEffects {
  constructor(
    private readonly actions$: Actions,
    private backendService: BackendService,
    private curateSearchService: CurateSearchService
  ) {}

  getResultInformationFromTreeViewFolderItemsAction$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetResultInformationFromTreeViewFolder),
      concatMap((action) =>
        from(this.curateSearchService.getResultInformationFromTreeViewFolderItems(action.treeViewItems)).pipe(
          map((data) => data && GetResultInformationFromTreeViewFolderSuccess({ resultInformation: data }))
        )
      )
    );
  }); 

  getTreeViewRootDirectory$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(GetTreeViewRootDirectory),
      concatMap(() =>
        this.backendService
          .getTreeViewRootDirectory()
          .pipe(map((data) => GetTreeViewRootDirectorySucces({ response: data })))
      )
    );
  });
}
