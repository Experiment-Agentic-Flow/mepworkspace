import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, of, switchMap, take, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CompanyWbsTagsResolver {
  constructor(
    private wbsFacade: WbsFacade,
    private applicationSettingsApi: ApplicationSettingsApi,
    private actions$: Actions
  ) {}

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot) {
    combineLatest([
      this.wbsFacade.selectedCategory$,
      this.wbsFacade.allWbsReferenceData$,
      this.applicationSettingsApi.applicationSettings$,
    ])
      .pipe(take(1))
      .subscribe(([categoryInfo, allWbsReferenceData, companySettings]) => {
        const treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [
          {
            forestId: categoryInfo.forestId,
            treeId: categoryInfo.id,
            deletedNodes: true,
          },
        ];

        if (
          (companySettings.region === 'US' || companySettings.region === 'CA') &&
          categoryInfo.industry == Industry.Mechanical &&
          (categoryInfo.treeName === 'WorkBreakdown2' || categoryInfo.treeName === 'WorkBreakdown')
        ) {
          const systemWbsReferenceDataTree = allWbsReferenceData.find(
            (data) =>
              data.region === companySettings.region &&
              data.industry === categoryInfo.industry &&
              data.treeName === categoryInfo.treeName
          );
          treeInformationList.push({
            forestId: systemWbsReferenceDataTree.forestId,
            treeId: systemWbsReferenceDataTree.treeId,
            deletedNodes: false,
          });
        }

        this.wbsFacade.loadNodes(treeInformationList);
      });

    const success$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesSuccess),
      switchMap(() => of(true))
    );

    const error$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesError),
      switchMap((error) => throwError(() => error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
