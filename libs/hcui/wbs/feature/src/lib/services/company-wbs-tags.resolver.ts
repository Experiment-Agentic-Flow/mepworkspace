import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, take, switchMap, of, throwError, merge } from 'rxjs';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class CompanyWbsTagsResolver {
  constructor(
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private actions$: Actions
  ) {}

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot) {
    combineLatest([
      this.wbsFacade.selectedCategory$,
      this.wbsFacade.allWbsReferenceData$,
      this.wbsStateService.companySettings$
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
          categoryInfo.industry == DiscriminatorIndustry.Mechanical &&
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
