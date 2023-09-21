import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApplicationType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";

@Component({
  selector: 'mep-estimate-grid',
  templateUrl: './estimate-grid.component.html',
  styleUrls: ['./estimate-grid.component.scss'],
})
export class EstimateGridComponent implements OnInit, OnDestroy {
  private readonly createEstimateUrlFragmentPath = 'create-estimate';

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  applicationId: string;
  isAlive = true;
  private readonly unsubscribe$ = new Subject<void>();

  gridOptions: MEPGridOptions;
  estimates: DataSource;
  toolbarItems = [];
  user: string;
  estimateViewModel: HcuiEstimateViewModel;
  isNewEstimate: boolean;
  projectId: string;
  isCreateJobsFeatureEnabled = false;
  private selectedRows = new BehaviorSubject<HcuiEstimateViewModel[]>([]);
  hideCreateEstimateButton$ = new BehaviorSubject(false);
  hideCopyEstimateButton$ = new BehaviorSubject(false);

  @ViewChild(DxPopupComponent, { static: true }) estimatePopup: DxPopupComponent;
  isCreateEstimatePopUpVisible: boolean;
  isDuplicateEstimatePopUpVisible: boolean;
  isDuplicateEstimateFeatureEnabled = false;
  hasEstimates: boolean;

  autoCreateEstimateQueryParams: {
    estimateId: string;
    estimateNumber: string;
    estimateName: string;
  };

  autoCreateEstimateMode = false;
  autoCreateBasePath = '';
  noValidGuidForQueryParamId = false;

  @Output() copyEstimate = new EventEmitter<HcuiEstimateViewModel>();

  constructor(
    private gridConfig: EstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private translocoService: TranslocoService,
    private route: ActivatedRoute,
    private stateService: StateService,
    private dialogService: MepDialogService
  ) {
    this.stateService.applicationId$.pipe(takeUntil(this.unsubscribe$)).subscribe((applicationId) => {
      this.applicationId = applicationId;
    });

    this.configureGridOptions();
    this.setToolbarItems();

    this.stateService.featureCreateJobs$.pipe(takeUntil(this.unsubscribe$)).subscribe((flag) => {
      this.isCreateJobsFeatureEnabled = flag;
    });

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
  }

  isValidGuid(text: string) {
    const patternStandardGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const patternShortGuid = /^[0-9a-f_\-]*$/i;

    if (patternStandardGuid.test(text)) return true;

    if (text.length > 9 && patternShortGuid.test(text)) return true;

    return false;
  }

  ngOnInit(): void {
    this.estimatesFacade.allEstimates$
      .pipe(
        withLatestFrom(
          this.estimatesFacade.loaded$,
          this.stateService.selectedProjectId$,
          this.stateService.featureFlagData$,
          this.stateService.hasProjectsFeatureOnLC$
        ),
        filter(
          ([, , selectedProjectId, , hasProjectsFeatureOnLC]) =>
            (this.applicationId === ApplicationType.LiveCount && !hasProjectsFeatureOnLC) ||
            selectedProjectId !== undefined
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([allEstimates, loaded, projectId, ffData, hasProjectsFeatureOnLC]) => {
        this.projectId = projectId;
        this.isDuplicateEstimateFeatureEnabled = ffData.TruEst_DEV_DuplicateEstimate;

        if (this.autoCreateEstimateMode) {
          this.validateAutoCreateEstimate(ffData, this.autoCreateEstimateQueryParams.estimateId, allEstimates);
        }

        if (loaded) {
          if (this.applicationId === ApplicationType.Mep && this.projectId) {
            if (this.projectId === NO_PROJECT) {
              allEstimates = allEstimates.filter((e: HcuiEstimate) => !e.projectId);
              this.hideCreateEstimateButton$.next(true);
            } else {
              allEstimates = allEstimates.filter((e: HcuiEstimate) => e.projectId === this.projectId);
              this.hideCreateEstimateButton$.next(false);
            }
            allEstimates = allEstimates.filter((e: HcuiEstimate) => e.version != null && e.version != 1);
          }
          if (this.applicationId === ApplicationType.LiveCount) {
            if (hasProjectsFeatureOnLC) {
              if (this.projectId === NO_PROJECT) {
                allEstimates = allEstimates.filter((e: HcuiEstimate) => !e.projectId);
              } else {
                allEstimates = allEstimates.filter((e: HcuiEstimate) => e.projectId === this.projectId);
              }
            }

            if (this.isCreateJobsFeatureEnabled) {
              this.hideCreateEstimateButton$.next(false);
            } else {
              this.hideCreateEstimateButton$.next(true);
            }
            if (ffData.LC_DebugTools) {
              this.hideCopyEstimateButton$.next(false);
            } else {
              this.hideCopyEstimateButton$.next(true);
            }
          } else {
            if (ffData.TruEst_DEV_DuplicateEstimate) {
              this.hideCopyEstimateButton$.next(false);
            } else {
              this.hideCopyEstimateButton$.next(true);
            }
          }

          this.hasEstimates = allEstimates.length !== 0 ? true : false;
          this.estimates = new DataSource({
            store: new ArrayStore({
              key: 'id',
              data: allEstimates,
            }),
          });
          this.gridOptions.dataSource = this.estimates;
        }

        if (this.autoCreateEstimateMode) {
          this.createEstimate();
        }
      });

    this.user = this.route.snapshot.data['user'];
  }

  onRowDblClick = (e) => {
    this.estimatesFacade.selectEstimate(e.data.id);
    this.stateService.resetUsedWorkBreakdowns();
  };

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

  private configureGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'estimateGridToolbar' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        hideItem$: this.hideCopyEstimateButton$,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        id: 'copyEstimate',
        tooltipText$: this.copyTooltip(),
        templateCssClass: 'theme-input-icon ticons ticons-file_copy action-icon icon-small',
        iconOnly: true,
        itemClicked: (action: MEPToolbarItem) => {
          this.copySelectedRow();
        },
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteEstimate',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedEstimate(this.selectedRows?.value[0]);
        },
      },
      {
        ...defaultEditToolbarItem,
        id: 'editEstimate',
        hideItem$: of(this.applicationId !== ApplicationType.Mep),
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        itemClicked: (action: MEPToolbarItem) => {
          this.editEstimate();
        },
      },
      {
        ...defaultCreateToolbarItem,
        hideItem$: this.hideCreateEstimateButton$,
        disableItem$: of(false),
        id: 'createEstimate',
        text: this.translocoService.translate('mepEstimates.estimates.createEstimate'),
        itemClicked: (action: MEPToolbarItem) => {
          this.createEstimate();
        },
      },
    ];
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('mepEstimates.estimates.grid.search'),
    };

    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  createEstimate() {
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

  editEstimate() {
    this.isNewEstimate = false;
    this.selectedRows.next(this.mepGrid.dxGrid.instance.getSelectedRowsData());
    this.selectedRows.asObservable().subscribe((row) => {
      this.estimateViewModel = { ...row[0] };
    });
    this.isCreateEstimatePopUpVisible = true;
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
  }

  deleteSelectedEstimate(estimate: HcuiEstimateViewModel) {
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.estimatesFacade.deleteEstimate(estimate.id);
        this.mepGrid?.dxGrid?.instance.deselectAll();
      }
    });
  }

  copySelectedRow() {
    if (this.applicationId === ApplicationType.LiveCount) {
      this.copyEstimate.emit(this.selectedRows?.value[0]);
    }
    else {
      this.selectedRows.next(this.mepGrid.dxGrid.instance.getSelectedRowsData());
      this.selectedRows.asObservable().subscribe((row) => {
        this.estimateViewModel = { ...row[0] };
      });
      
      this.isDuplicateEstimatePopUpVisible = true;
    }
  }

  copyTooltip() {    
    return this.selectedRows
              .asObservable()
              .pipe(
                map((rows) =>
                  rows.length > 0
                    ? this.translocoService.translate('mepEstimates.estimates.copyButtonTooltip')
                    : this.translocoService.translate('mepEstimates.estimates.disabledCopyButtonTooltip')
                )
              );    
  }

  onActionItemClicked(action: string) {
    switch (action) {
      case 'create': {
        this.createEstimate();
        break;
      }
      default: {
        break;
      }
    }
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

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCreateToolbarItem,
        id: 'createEstimate',
        hideItem$: this.hideCreateEstimateButton$,
        disableItem$: of(false),
        text: this.translocoService.translate('mepEstimates.estimates.createEstimate'),
      }),
    ] as MEPToolbarItem[];
  }
}
