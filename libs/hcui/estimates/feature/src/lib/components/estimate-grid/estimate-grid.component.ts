import { Component, OnDestroy, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { filter, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { EstimateGridConfig } from './configuration/estimate-grid-config';

@Component({
  selector: 'mep-hcui-estimate-grid',
  templateUrl: './estimate-grid.component.html',
  styleUrls: ['./estimate-grid.component.scss'],
})
export class HcuiEstimateGridComponent implements OnInit, OnDestroy {
  private readonly createEstimateUrlFragmentPath = 'create-estimate';

  private readonly unsubscribe$ = new Subject<void>();

  gridOptions: MEPGridOptions;
  allEstimates: HcuiEstimateViewModel[] = [];

  hideCreateEstimateButton = true;
  hideCopyEstimateButton = true;
  hideEditEstimateButton = true;

  user: string;
  estimateViewModel: HcuiEstimateViewModel;
  isNewEstimate: boolean;
  projectId: string;

  isCreateEstimatePopUpVisible: boolean;
  isDuplicateEstimatePopUpVisible: boolean;
  isDuplicateEstimateFeatureEnabled = false;

  autoCreateEstimateQueryParams: {
    estimateId: string;
    estimateNumber: string;
    estimateName: string;
  };

  autoCreateEstimateMode = false;
  autoCreateBasePath = '';
  noValidGuidForQueryParamId = false;

  constructor(
    private gridConfig: EstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private route: ActivatedRoute,
    private stateService: StateService
  ) {
    this.gridOptions = this.gridConfig.options;

    this.hideEditEstimateButton = false;

    this.route.url.pipe(take(1)).subscribe((urlSegments) => {
      if (urlSegments && urlSegments.length > 1) {
        const pathParts = urlSegments.map((segment) => segment.path);
        const createEstimatePartIndex = pathParts.length - 1;
        const projectIdIndex = 0;
        const projectId = pathParts[projectIdIndex];

        console.log('Browser projectId=' + projectId);

        this.autoCreateEstimateMode = pathParts[createEstimatePartIndex] === this.createEstimateUrlFragmentPath;
        if (this.autoCreateEstimateMode) {
          // remove 'create-estimate'
          pathParts.splice(createEstimatePartIndex, 1);

          this.autoCreateBasePath = pathParts.join('/');
        }
      }
    });

    this.route.queryParams.pipe(take(1)).subscribe((params) => {
      this.autoCreateEstimateQueryParams = {
        estimateId: params['id'],
        estimateNumber: params['number'],
        estimateName: params['name'],
      };
      if (this.autoCreateEstimateMode) {
        console.log(
          `Browser create-estimate parameters: id=${this.autoCreateEstimateQueryParams.estimateId}, number=${this.autoCreateEstimateQueryParams.estimateNumber}, name=${this.autoCreateEstimateQueryParams.estimateName} }`
        );
      }
    });

    this.estimatesFacade.allEstimates$
      .pipe(
        withLatestFrom(
          this.estimatesFacade.loaded$,
          this.stateService.selectedProjectId$,
          this.stateService.featureFlagData$
        ),
        filter(([, , selectedProjectId, ,]) => selectedProjectId !== undefined),
        takeUntilDestroyed()
      )
      .subscribe(([allEstimates, loaded, projectId, ffData]) => {
        this.projectId = projectId;
        this.isDuplicateEstimateFeatureEnabled = ffData.TruEst_DEV_DuplicateEstimate;

        if (this.autoCreateEstimateMode) {
          this.validateAutoCreateEstimate(ffData, this.autoCreateEstimateQueryParams.estimateId, allEstimates);
        }

        if (loaded) {
          if (this.projectId === NO_PROJECT) {
            allEstimates = allEstimates.filter((e: HcuiEstimate) => !e.projectId);

            this.hideCreateEstimateButton = true;
          } else {
            allEstimates = allEstimates.filter((e: HcuiEstimate) => e.projectId === this.projectId);

            this.hideCreateEstimateButton = false;
          }
          allEstimates = allEstimates.filter((e: HcuiEstimate) => e.version != null && e.version != 1);

          this.hideCopyEstimateButton = !ffData.TruEst_DEV_DuplicateEstimate;

          this.allEstimates = allEstimates;
        }

        if (this.autoCreateEstimateMode) {
          this.onCreateEstimate();
        }
      });
  }

  isValidGuid(text: string) {
    const patternStandardGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const patternShortGuid = /^[0-9a-f_\-]*$/i;

    if (patternStandardGuid.test(text)) return true;

    if (text.length > 9 && patternShortGuid.test(text)) return true;

    return false;
  }

  ngOnInit(): void {
    this.user = this.route.snapshot.data['user'];
  }

  onRowDblClick(estimate: HcuiEstimateViewModel) {
    this.stateService.resetUsedWorkBreakdowns();
  }

  // check that everything is in order for proceeding with the create-estimate request
  validateAutoCreateEstimate(ffData: FeatureToggleData, estimateId: string, allEstimates: { id: string }[]) {
    let allowAutoCreate = ffData.TruEst_OpenFromProjectSight;

    this.noValidGuidForQueryParamId = false;

    if (!allowAutoCreate) {
      this.autoCreateEstimateMode = false;
    } else {
      if (!estimateId) {
        // current Acceptance Criteria is that the sender of data must specify a GUID, although no other code actually assumes or requires this
        this.autoCreateEstimateMode = false;
        this.noValidGuidForQueryParamId = true;
      } else if (allEstimates.find((e) => e.id === estimateId)) {
        // the current design is that if the guid passed in matches an existing estimate, we do not do autoCreateEstimate
        this.autoCreateEstimateMode = false;
      } else if (!this.isValidGuid(estimateId)) {
        // malformed GUID is a no go
        this.autoCreateEstimateMode = false;
        this.noValidGuidForQueryParamId = true;
      }
    }
  }

  onCreateEstimate() {
    this.isNewEstimate = true;
    this.estimateViewModel = new HcuiEstimateViewModel(this.user);
    if (this.autoCreateEstimateQueryParams) {
      if (this.autoCreateEstimateQueryParams.estimateName) {
        this.estimateViewModel.name = this.autoCreateEstimateQueryParams.estimateName;
      }

      if (this.autoCreateEstimateQueryParams.estimateNumber) {
        this.estimateViewModel.estimateid = this.autoCreateEstimateQueryParams.estimateNumber;
      }

      if (this.autoCreateEstimateQueryParams.estimateId) {
        this.estimateViewModel.id = this.autoCreateEstimateQueryParams.estimateId;
      }
    }

    this.isCreateEstimatePopUpVisible = true;
  }

  onEditEstimate(estimate: HcuiEstimateViewModel) {
    this.isNewEstimate = false;
    this.estimateViewModel = estimate;
    this.isCreateEstimatePopUpVisible = true;
  }

  onCopyEstimate(selectedEstimate: HcuiEstimateViewModel) {
    this.estimateViewModel = { ...selectedEstimate };

    this.isDuplicateEstimatePopUpVisible = true;
  }

  onClosePopup() {
    if (this.autoCreateEstimateMode) {
      window.history.replaceState(undefined, undefined, this.autoCreateBasePath);
      this.autoCreateEstimateMode = false;
    }

    this.isCreateEstimatePopUpVisible = false;
    this.isDuplicateEstimatePopUpVisible = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
