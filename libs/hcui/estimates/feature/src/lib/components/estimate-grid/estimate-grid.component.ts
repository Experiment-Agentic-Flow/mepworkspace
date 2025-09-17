import { Component, DestroyRef, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { combineLatest, timer } from 'rxjs';
import { filter, map, take, withLatestFrom } from 'rxjs/operators';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';

@Component({
  selector: 'mep-hcui-estimate-grid',
  templateUrl: './estimate-grid.component.html',
  styleUrls: ['./estimate-grid.component.scss'],
  standalone: false,
})
export class HcuiEstimateGridComponent implements OnInit, OnDestroy {
  private readonly createEstimateUrlFragmentPath = 'create-estimate';

  private readonly destroy: DestroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly router = inject(Router);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly estimateLastOpenedService = inject(EstimateLastOpenedService);

  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];

  hideCreateEstimateButton = true;
  hideEditEstimateButton = true;
  hideCopyEstimateWithTakeoffButton = true;

  user: string;
  estimateViewModel: HcuiEstimateViewModel;
  isNewEstimate: boolean;
  projectId: string;

  isManageEstimatePopUpVisible: boolean;

  autoCreateEstimateQueryParams: {
    estimateId: string;
    estimateNumber: string;
    estimateName: string;
  };

  autoCreateEstimateMode = false;
  autoCreateBasePath = '';
  noValidGuidForQueryParamId = false;
  invalidMcaaSnackbarConfig = null;
  isBusy = computed(() => {
    return this.estimatesFacade.isSpinnerVisible();
  });

  isInvalidMcaaSnackbarVisible = computed(() => {
    const invalid = this.estimatesFacade.isInvalidMcaaToken();
    if (invalid) {
      //'isOnCopyEstimateWithTakeoff' prevents automatic navigation to selected estimate after 'copyEstimateWithTakeoff' action started.
      //Allow user to change page on invalid MCAA but delay flag change so it won't interfere with automatic navigation.
      timer(1000).subscribe(() => {
        this.estimatesFacade.setIsOnCopyEstimateWithTakeoff(false, this.duplicateEstimate?.name);
      });
    }
    return invalid;
  });

  isCopyEstimatePopUpVisible: boolean = false;
  duplicateEstimate: EstimateInfo;

  constructor(
    private gridConfig: EstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private route: ActivatedRoute,
    private projectsApi: ProjectsApi,
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.sorting.mode = 'single';

    this.hideEditEstimateButton = false;
    this.hideCopyEstimateWithTakeoffButton = false;
    this.route.url.pipe(take(1)).subscribe((urlSegments) => {
      if (urlSegments && urlSegments.length > 1) {
        const pathParts = urlSegments.map((segment) => segment.path);
        const createEstimatePartIndex = pathParts.length - 1;
        const projectIdIndex = 0;
        const projectId = pathParts[projectIdIndex];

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
    });

    this.estimatesFacade.allEstimatesInfo$
      .pipe(
        withLatestFrom(this.estimatesFacade.loaded$, this.projectsApi.selectedProjectId$),
        filter(([, loaded, selectedProjectId]) => !!selectedProjectId && loaded),
        takeUntilDestroyed()
      )
      .subscribe(([allEstimates, loaded, projectId]) => {
        this.projectId = projectId;

        if (this.autoCreateEstimateMode) {
          this.validateAutoCreateEstimate(this.autoCreateEstimateQueryParams.estimateId, allEstimates);
        }

        this.hideCreateEstimateButton = this.projectId === NO_PROJECT;

        // Filter estimates for the current project
        const projectEstimates = allEstimates.filter((item) => item.projectId === this.projectId);

        // Enrich the estimates with their last opened dates
        this.allEstimates = this.estimateLastOpenedService.enrichEstimatesWithLastOpenedDates(projectEstimates);

        if (this.autoCreateEstimateMode) {
          this.onCreateEstimate();
        }
      });

    this.invalidMcaaSnackbarConfig = {
      id: 'copyEstimateWithTakeoffInvalidMcaa',
      icon: 'ticons ticons-solid_alert',
      content: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.invalidMcaaToken'),
      type: 'snack-warning',
      okBtnText: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.addMcaaTokenBtn'),
      showCloseBtn: true,
    };

    this.estimatesFacade.isValidMCAATokenSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isCopyEstimatePopUpVisible = true;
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
    this.estimatesFacade.clearSelectedEstimate();
    combineLatest([this.estimatesFacade.selectedEstimate$, this.estimatesFacade.isOnManageEstimate$])
      .pipe(
        filter(([selectedEstimate, isOnManageEstimate]) => !!selectedEstimate && isOnManageEstimate),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([estimate, isOnManageEstimate]) => {
        const selectedEstimate = cloneDeep(estimate);
        this.estimateViewModel = selectedEstimate;
        this.isManageEstimatePopUpVisible = true;
      });

    this.user = this.route.snapshot.data['user'];
  }

  onRowDblClick(estimate: HcuiEstimateViewModel) {
    this.estimatesFacade.loadAndSelectEstimate(estimate.id);
    this.estimateLastOpenedService.updateEstimateLastOpened(estimate.id);
  }

  // check that everything is in order for proceeding with the create-estimate request
  validateAutoCreateEstimate(estimateId: string, allEstimates: { id: string }[]) {
    this.noValidGuidForQueryParamId = false;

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

    this.isManageEstimatePopUpVisible = true;
  }

  onEditEstimate(estimate: HcuiEstimateViewModel) {
    this.estimatesFacade.loadAndSelectEstimate(estimate.id);
    this.estimatesFacade.setIsOnManageEstimate(true);
  }

  onClosePopup() {
    if (this.autoCreateEstimateMode) {
      window.history.replaceState(undefined, undefined, this.autoCreateBasePath);
      this.autoCreateEstimateMode = false;
    }

    this.isManageEstimatePopUpVisible = false;
    this.isNewEstimate = false;
    this.estimatesFacade.clearSelectedEstimate();
    this.estimatesFacade.setIsOnManageEstimate(false);
  }
  onCloseCopyEstimatePopup() {
    this.isCopyEstimatePopUpVisible = false;
    this.resetIsOnCopyEstimateTakeoff();
  }

  onCopyEstimateWithTakeoff(estimate: EstimateInfo) {
    this.estimatesFacade.loadAndSelectEstimate(estimate.id);
    this.estimatesFacade.validateMCAAToken();
    this.duplicateEstimate = cloneDeep(estimate);
  }

  onSnackbarAddMcaaTokenClicked() {
    this.resetIsOnCopyEstimateTakeoff();
    this.router.navigate(['/mcaaauthentication']);
  }

  onInvalidMcaaSnackbarCloseClicked() {
    this.resetIsOnCopyEstimateTakeoff();
  }

  ngOnDestroy(): void {
    this.estimatesFacade.setIsInvalidMcaaToken(false);
  }

  private resetIsOnCopyEstimateTakeoff() {
    this.estimatesFacade.setIsOnCopyEstimateWithTakeoff(false, this.duplicateEstimate?.name);
    this.estimatesFacade.clearSelectedEstimate();
    this.estimatesFacade.setIsInvalidMcaaToken(false);
  }
}
