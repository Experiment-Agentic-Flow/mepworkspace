import { Injectable } from '@angular/core';

import { Router } from '@angular/router';
import { HcuiProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, of } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DeletedProjectResolverService {
  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: HcuiProjectsFacade,
    private router: Router
  ) {}

  resolve() {
    const result$ = combineLatest([
      this.estimatesFacade.selectedEstimateProjectId$,
      this.projectsFacade.allUserProjects$,
      this.projectsFacade.hasProjectDeletedError$,
    ]).pipe(
      map(([selectedProjectId, allUserProjects, hasProjectDeletedError]) => {
        // If no project is selected, then we don't need to check if the project is deleted
        if (!selectedProjectId || selectedProjectId === NO_PROJECT) {
          return of(true);
        }
        const userProject = allUserProjects.find((project) => project.id === selectedProjectId);

        // If the project is not found in the user's projects and the project has been deleted in Connect, we stop the navigation
        if (!userProject && hasProjectDeletedError) {
          this.projectsFacade.setProjectDeletedError(true);
          this.router.navigate(['all-estimates']);
          return of(false);
        } else {
          return of(true);
        }
      }),
      take(1)
    );

    return result$;
  }
}
