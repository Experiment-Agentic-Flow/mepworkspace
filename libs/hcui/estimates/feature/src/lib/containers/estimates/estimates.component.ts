import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable, combineLatest } from 'rxjs';
import { filter, take, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss'],
})
export class EstimatesComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  readonly createEstimateUrlFragmentPath = 'create-estimate';
  alive = true;

  isAuthenticated$: Observable<boolean>;

  projectId: string;
  queryParamsEstimateId: string;
  autoCreateEstimateMode = false;
  userId: string;
  featureDuplicateEstimate: boolean;
  isOnManageEstimate = false;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private estimateStateService: StateService,
    private route: ActivatedRoute,
    private licenseFacade: LicenseFacade,
    private projectsApi: ProjectsApi
  ) {
    this.isAuthenticated$ = estimateStateService.isAuthenticated$;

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
      this.estimateStateService.selectedProjectId$.pipe(takeWhile(() => this.alive)).subscribe((projectId) => {
        this.projectId = projectId;
      });
    } else {
      this.licenseFacade.featureDevEstimatesLandingPage$
        .pipe(
          takeWhile(() => this.alive),
          withLatestFrom(this.estimateStateService.allUserProjects$)
        )
        .subscribe(([isEstimatesLandingPageEnabled, allUserProjects]) => {
          if (isEstimatesLandingPageEnabled) {
            const selectedProject = allUserProjects.find((x) => x.id === this.projectId);

            if (!selectedProject) {
              this.projectsApi.setProjectWithoutAccess(this.projectId);
            } else {
              this.estimateStateService.setProjectId(this.projectId);
            }
          } else {
            this.estimateStateService.setProjectId(this.projectId);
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
          this.estimatesFacade.selectEstimate(autoCreateEstimateId);
        } else {
          //const estimateIdList = allEstimates.map((a) => a.id);
          //this.estimatesFacade.loadThumbNails(estimateIdList); //TODO: check if need
        }
      });

    combineLatest([this.estimateStateService.userId$, this.estimateStateService.featureFlagData$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([userId, ffData]) => {
        this.userId = userId;
        this.featureDuplicateEstimate = ffData.TruEst_DEV_DuplicateEstimate;

        if (this.featureDuplicateEstimate) {
          this.estimatesFacade.duplicateEstimateHubConnection(userId);
        }
      });

    this.estimatesFacade.isOnManageEstimate$.pipe(takeWhile(() => this.alive)).subscribe((isOnManageEstimate) => {
      this.isOnManageEstimate = isOnManageEstimate;
    });
  }

  canDeactivate(): boolean {
    return !this.isOnManageEstimate;
  }

  ngOnDestroy() {
    if (this.featureDuplicateEstimate) {
      this.estimatesFacade.disconnectDuplicateEstimateHub(this.userId);
    }
    this.alive = false;
  }
}
