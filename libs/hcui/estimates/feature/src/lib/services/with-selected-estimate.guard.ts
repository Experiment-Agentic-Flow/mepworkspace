import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';

export const canActivateWithSelectedEstimate: CanActivateFn = (next) => {
  const estimatesFacade = inject(HcuiEstimatesFacade);
  const projectsFacade = inject(ProjectsFacade);
  const router = inject(Router);

  return estimatesFacade.selectedEstimate$.pipe(
    withLatestFrom(projectsFacade.selectedProjectId$),
    switchMap(([estimate, projectId]) => {
      if (projectId) {
        return estimate ? of(true) : buildTree(`${next.data?.estimatesGuard?.redirectTo}/${projectId}`);
      }
      return estimate ? of(true) : buildTree(next.data?.estimatesGuard?.redirectTo);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
