import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { filter, map, take, takeWhile, withLatestFrom } from 'rxjs/operators';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimatesComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  readonly createEstimateUrlFragmentPath = 'create-estimate';
  alive = true;

  isAuthenticated$: Observable<boolean>;

  projectId: string;
  queryParamsEstimateId: string;
  autoCreateEstimateMode = false;
  isOnManageEstimate = false;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private route: ActivatedRoute,
    private projectsApi: ProjectsApi,
    private authenticateApi: AuthenticateApi
  ) {
    this.isAuthenticated$ = authenticateApi.isAuthenticated$;

    this.route.url.pipe(take(1)).subscribe((urlSegments) => {
      if (urlSegments && urlSegments.length > 1) {
        const pathParts = urlSegments.map((segment) => segment.path);
        const createEstimatePartIndex = pathParts.length - 1;
        this.autoCreateEstimateMode = pathParts[createEstimatePartIndex] === this.createEstimateUrlFragmentPath;
      }
    });

    this.route.paramMap.pipe(take(1)).subscribe((pMap) => {
      this.projectId = pMap.get('projectId');
    });

    this.route.queryParams.pipe(take(1)).subscribe((params) => {
      this.queryParamsEstimateId = params['id'];
    });
  }

  ngOnInit() {
    if (!this.projectId) {
      this.projectsApi.selectedProjectId$.pipe(takeWhile(() => this.alive)).subscribe((projectId) => {
        this.projectId = projectId;
      });
    } else {
      this.projectsApi.allProjects$.pipe(takeWhile(() => this.alive)).subscribe((allUserProjects) => {
        const selectedProject = allUserProjects.find((x) => x.id === this.projectId);

        if (!selectedProject) {
          this.projectsApi.setProjectWithoutAccess(this.projectId);
        } else {
          this.projectsApi.selectProject(this.projectId);
        }
      });
    }

    this.estimatesFacade.clearSelectedEstimate();

    this.estimatesFacade.loaded$
      .pipe(
        takeWhile(() => this.alive),
        filter((loaded) => loaded),
        withLatestFrom(this.estimatesFacade.allEstimatesInfo$)
      )
      .subscribe(([, allEstimates]) => {
        const autoCreateEstimateId = this.autoCreateEstimateMode ? this.queryParamsEstimateId : undefined;
        const openExistingEstimate = autoCreateEstimateId && allEstimates.find((e) => e.id === autoCreateEstimateId);

        if (openExistingEstimate) {
          this.estimatesFacade.loadAndSelectEstimate(autoCreateEstimateId);
        }
      });

    this.estimatesFacade.isOnManageEstimate$.pipe(takeWhile(() => this.alive)).subscribe((isOnManageEstimate) => {
      this.isOnManageEstimate = isOnManageEstimate;
    });
  }

  canDeactivate(): boolean {
    return !this.isOnManageEstimate && !this.estimatesFacade.isOnCopyEstimateWithTakeoff();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
