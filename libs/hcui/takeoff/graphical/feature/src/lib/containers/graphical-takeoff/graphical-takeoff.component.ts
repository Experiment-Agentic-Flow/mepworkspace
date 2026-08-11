import {
  AfterViewInit,
  Component,
  computed,
  effect,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  Signal,
  signal,
  TemplateRef,
  untracked,
  ViewChild,
  ViewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { AnnotationPersistencePreparationService } from '@hcworkspace/hcui/takeoff/shared/util';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationWith,
  DescriptionByTakeoffIds,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi, DrawingsConfigService } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  SharedGraphicalTakeoffApi,
  SharedGraphicalTakeoffFeatures,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { LinkedViewService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { AutocountDesignationPanelComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { TakeoffContainerComponent } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem, TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffContainersStorage, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { cloneDeep } from 'lodash';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, startWith, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { SplitWindowDrawingApi } from '@hcworkspace/hcui/takeoff/split-window/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';

export const GRAPHICAL_CONTAINERS_STORAGE_KEY = 'graphical-takeoff-containers-user-state';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss'],
  providers: [TakeoffPanelFacade, TakeoffAutomaticFittingService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GraphicalTakeoffComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(TakeoffContainerComponent) takeoffContainer: TakeoffContainerComponent;
  @ViewChild(SplitComponent) splitComponent: SplitComponent;
  @ViewChildren(SplitAreaDirective) splitArea: QueryList<SplitAreaDirective>;
  @ViewChild('reviewPanelTemplate', { static: true }) private readonly reviewPanelTemplate: TemplateRef<any>;
  @ViewChild(AutocountDesignationPanelComponent) private designationPanel: AutocountDesignationPanelComponent;

  private annotationsApi = inject(AnnotationsApi);
  private annotationQuantityProcessor = inject(AnnotationQuantityProcessor);
  private annotationPersistencePreparationService = inject(AnnotationPersistencePreparationService);
  private autocountFacade = inject(AutocountFacade);
  private autocountApi = inject(AutocountApi);
  private schedulesApi = inject(SchedulesApi);
  private sharedGraphicalTakeoffFeatures = inject(SharedGraphicalTakeoffFeatures);
  private autoRenameApi = inject(AutoRenameApi);
  private drawingCompareApi = inject(DrawingCompareApi);
  private estimatesApi = inject(EstimatesApi);
  private linkedViewService = inject(LinkedViewService);
  private coreTakeoffApi = inject(CoreTakeoffApi);
  private customItemTakeoffFacade = inject(CustomItemsTakeoffFacade);
  private graphicalTakeoffFacade = inject(GraphicalTakeoffFacade);
  private localStorageService = inject(LocalStorageService);
  private navigationFacade = inject(NavigationFacade);
  private router = inject(Router);
  private sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private mepDialogService = inject(MepDialogService);
  private takeoffAutomaticFittingService = inject(TakeoffAutomaticFittingService);
  private takeoffPanelFacade = inject(TakeoffPanelFacade);
  private toastService = inject(MepToastService);
  private takeoffOrchestratorApi = inject(TakeoffOrchestratorApi);
  private drawingsApi = inject(DrawingsApi);
  private drawingsConfigService = inject(DrawingsConfigService);
  private textSearchApiService = inject(TextSearchApiService);
  private mepAuthenticationApi = inject(AuthenticateApi);
  private gridRefreshService = inject(GridRefreshService);
  private estimateTakeoffApi = inject(EstimateTakeoffApi);
  private splitWindowDrawingApi = inject(SplitWindowDrawingApi);

  // Pixel values for split panel sizes
  readonly DEFAULT_CANVAS_SIZE = 700;
  readonly DEFAULT_BOTTOM_PANEL_SIZE = 350;
  readonly BOTTOM_PANEL_MIN_SIZE = 46;
  readonly MIN_CANVAS_SIZE = 180; // Minimum size in pixels for the canvas area
  readonly BREADCRUMB_HEIGHT = 36; // Height of the breadcrumb component in pixels

  activeContainer: TakeoffContainerType;
  activeDrawing: any = {}; //Needed here
  isBottomPanelOpen = false;
  isSplitDisabled = false;
  canvasSplitSize: number;
  bottomPanelSplitSize: number;
  readonly isDrawingCompareAlignmentInProgress = this.drawingCompareApi.isAlignmentInProgress;
  isScaleSet = false;
  selectedEstimateId = null;
  transactionId: string = Guid.create().toString();
  disableBottomPanel$ = new BehaviorSubject(false);
  selectedEstimateLineItem: EstimateLineItem;
  private splitSizeStorageKey: string;

  selectedItemIdFromAuditTrail$: BehaviorSubject<string> = new BehaviorSubject(undefined);
  annotationGroups: AnnotationGroup[];
  estimateLineItem: EstimateLineItem;
  userId: string;
  username: string;
  unsubscribe$ = new Subject<void>();
  selectedLineItemId: string;
  itemDescription: string;
  disableGraphicalTakeoff = false;
  showBottomPanel$ = this.autocountFacade.activeContextRequiresCanvas$.pipe(
    map((autocountContextRequiresCanvas) => {
      return !autocountContextRequiresCanvas;
    })
  );

  private readonly linkedDesignation = computed(() => {
    const search = this.autocountApi.selectedSearch();
    if (!search?.isAutoScheduleDetection) return undefined;
    const searchName = search.name;
    return this.schedulesApi
      .loadedSchedules()
      .filter((s) => s.listCategories?.includes('Estimating:Designations'))
      .flatMap((s) => s.designations)
      .find((d) => d.key === searchName);
  });

  readonly isSpinnerVisible = signal(false);

  readonly isChangeScaleInProgress = computed(() => {
    return this.drawingsApi.isChangeScaleInProgress() && this.drawingsConfigService.showSpinnerDuringScaleChange();
  });

  bottomContainerConfig: TakeoffContainersStorage;
  isBottomPanelVisible = signal<boolean | undefined>(undefined);

  constructor() {
    effect(() => {
      const linkedDesignation = this.linkedDesignation();
      if (linkedDesignation) {
        untracked(() => {
          this.autocountApi.registerReviewPanelTemplate({
            templateRef: this.reviewPanelTemplate,
            onDrawAndClose: (resultsToDraw) => this.designationPanel?.onDrawAndClose(resultsToDraw),
            onDrawAndContinue: (resultsToDraw) => this.designationPanel?.onDrawAndContinue(resultsToDraw),
          });
        });
      } else {
        untracked(() => this.autocountApi.clearReviewPanelTemplate());
      }
    });

    this.splitSizeStorageKey = `${GRAPHICAL_CONTAINERS_STORAGE_KEY}-${this.mepAuthenticationApi.userId()}`;
    this.bottomContainerConfig = this.localStorageService.get(this.splitSizeStorageKey);
    if (!this.bottomContainerConfig) {
      this.bottomContainerConfig = {
        isContainerVisible: true,
        size: this.DEFAULT_BOTTOM_PANEL_SIZE,
      };
      this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    }

    // Handle window resize to adjust the split sizes
    window.addEventListener('resize', this.handleWindowResize.bind(this));

    this.handleDrawingChanged();
    this.setDetailWhenIsLinkToEstimateStep();
    this.closeAndOpenBottomPanelDuringLinkedView();
    this.handleCancelRunSuccess();

    //We need this code for the breadcrumb component. When you click on the name of an estimate in the breadcrumb, a navigation starts with the following path: /estimate-takeoff.
    //And when the navigation starts we have to set activeBottomPanel with AuditTrail.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart && event.url == '/estimate-takeoff'),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (this.takeoffContainer.activeToolbarItem !== ToolbarOptions.AuditTrail) {
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
          this.setActiveContainer(TakeoffContainerType.AuditTrail);
        }
      });

    this.annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((groupToDelete) => {
        const deleteDialog = this.mepDialogService.deleteConfirmation();
        deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
          if (deleteConfirmed) {
            this.deleteLinkedAnnotationGroup(groupToDelete.estimateLineItemId, groupToDelete.id);
          }
        });
      });

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
        const takeoffInProgress = this.sharedGraphicalTakeoffApi.takeoffInProgress();
        if (takeoffInProgress) {
          this.saveTakeoffInProgress(takeoffInProgress, data);
        } else {
          this.saveAnnotationGroups(data);
        }
      });

    effect(() => {
      if (this.isBottomPanelVisible() === undefined) {
        return;
      }

      if (this.isBottomPanelVisible()) {
        this.expandBottomPanel();
      } else {
        this.collapseBottomPanel();
      }
    });

    effect(() => {
      const activeMergeMode = this.sharedGraphicalTakeoffApi.mergeMode();
      const activeSplitMode = this.sharedGraphicalTakeoffApi.splitMode();
      if (activeMergeMode || activeSplitMode) {
        this.closeAndDisableBottomPanel();
      } else {
        this.openAndEnableBottomPanel();
      }
    });

    effect(() => {
      const qty = this.sharedGraphicalTakeoffApi.takeoffInProgressQty();
      this.coreTakeoffApi.updateTakeoffCount(qty?.countedCount || null);
      this.coreTakeoffApi.updateTakeoffLength(qty?.countedLength || null);
    });

    const returnedIsSearchTextVisible = (window['returnStateOptions'] as { isSearchTextVisible?: boolean })
      ?.isSearchTextVisible;
    if (
      typeof returnedIsSearchTextVisible === 'boolean' &&
      this.textSearchApiService.isSearchTextVisible() !== returnedIsSearchTextVisible
    ) {
      this.textSearchApiService.toggleSearchText();
    }
    delete window['returnStateOptions'];
  }

  ngAfterViewInit(): void {
    this.isBottomPanelVisible.set(this.bottomContainerConfig.isContainerVisible);
  }

  ngOnInit() {
    this.setupDisableGraphicalTakeoffState();

    // Takeoff / Annotations orchestration streams.
    // Alternatively these could be handled via graphical orchestration effects rather than here within the container
    this.createRunOnTakeoffStarted();
    this.resetRunOnTakeoffMeasureChanged();
    this.resetRunOnTakeoffQuantityCleared();
    this.resetOnTakeoffFinished();
    this.commitTakeoffOnPanelCommitted();
    this.handleMultiPageRunToolActivation();

    combineLatest([
      this.estimateTakeoffApi.isLineItemReplaced$,
      this.estimateTakeoffApi.selectedLineItem$,
      this.selectedItemIdFromAuditTrail$,
    ])
      .pipe(
        filter(([isLineItemReplaced, selectedLineItem, selectedItemFromAuditTrail]) => {
          return isLineItemReplaced && Boolean(selectedLineItem) && Boolean(selectedItemFromAuditTrail);
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([_, selectedLineItem, selectedItemFromAuditTrail]) => {
        const payload: DescriptionByTakeoffIds = {
          takeoffIds: [selectedItemFromAuditTrail],
          description: selectedLineItem.itemDescription,
        };
        this.annotationsApi.updateDescriptionsByTakeoffIds([payload]);
      });

    this.estimatesApi.selectedEstimateId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.annotationsApi.annotationGroups$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
    });

    this.setupSaveAnnotations();

    this.estimateTakeoffApi.selectedLineItem$
      .pipe(
        filter((item) => !!item),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((lineItem) => {
        this.estimateLineItem = cloneDeep(lineItem);
      });

    combineLatest([this.mepAuthenticationApi.userId$, this.mepAuthenticationApi.userName$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([userId, username]) => {
        this.userId = userId;
        this.username = username;
      });

    combineLatest([this.estimatesApi.selectedEstimateId$, this.mepAuthenticationApi.userId$])
      .pipe(take(1))
      .subscribe(([selectedEstimateId, userId]) => {
        this.userId = userId;
        this.takeoffOrchestratorApi.createTakeoffHubConnection(selectedEstimateId, userId, this.transactionId);
      });

    this.takeoffOrchestratorApi.linkErrorInformation$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.onToggleSpinner(false);
    });

    this.takeoffOrchestratorApi.linkSuccessResult$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((linkSuccessResult) => linkSuccessResult?.success)
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
        this.sharedGraphicalTakeoffApi.clearTakeoffInProgress();
      });

    combineLatest([
      this.takeoffOrchestratorApi.isDeleteTakeoffSuccessfully$,
      this.takeoffOrchestratorApi.deleteErrorInformation$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(
          ([isDeleteTakeoffSuccessfully, deleteErrorInformation]) =>
            isDeleteTakeoffSuccessfully || deleteErrorInformation?.errorMessage != null
        )
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
      });

    this.autoRenameApi.isAutoRenameSnapshotPanelOpen$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isAutoRenameSnapshotPanelOpen) => {
        this.setupAutoRenamePanel(isAutoRenameSnapshotPanelOpen);
      });

    this.splitPrimaryDrawingWindow();

    this.estimateTakeoffApi.linkAnnotation$.pipe(takeUntil(this.unsubscribe$)).subscribe((linkAnnotation) => {
      this.selectedLineItemId = linkAnnotation.selectedLineItemId;
      this.itemDescription = linkAnnotation.itemDescription;

      const annotationGroupType =
        linkAnnotation.lineItemType === AnnotationGroupType.lengthTakeoff
          ? AnnotationGroupType.lengthTakeoff
          : AnnotationGroupType.manualCountTakeoff;
      this.sharedGraphicalTakeoffApi.startTakeoff({
        takeoffId: this.selectedLineItemId,
        itemDescription: this.itemDescription,
        annotationGroupType,
        isLinkToEstimatingStep: true,
        presentation: 'primary',
      });
    });

    this.setActiveContainer(TakeoffContainerType.AuditTrail);
  }

  private setupDisableGraphicalTakeoffState() {
    const disableFromTakeoffLifecycle$ = this.coreTakeoffApi.takeoffStarted$.pipe(
      map((takeoff) => takeoff.isLinked || takeoff.mode === TakeoffMode.Edit),
      startWith(false),
      distinctUntilChanged()
    );

    const disableFromTwoStageContext$ = this.coreTakeoffApi.takeoffContext$.pipe(
      map((context) => context?.isTwoStageCommit === true && context.isLinkedMeasureCommitted === true),
      startWith(false),
      distinctUntilChanged()
    );

    combineLatest([disableFromTakeoffLifecycle$, disableFromTwoStageContext$])
      .pipe(
        // Disable canvas when either baseline lifecycle state or two-stage commit context requires it.
        map(([disableFromTakeoff, disableFromTwoStage]) => disableFromTakeoff || disableFromTwoStage),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((isDisabled) => {
        this.disableGraphicalTakeoff = isDisabled;
      });
  }

  private splitPrimaryDrawingWindow() {
    this.splitWindowDrawingApi.isPrimaryDrawingDetached$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((isPrimaryDrawingDetached) => isPrimaryDrawingDetached)
      )
      .subscribe((isPrimaryDrawingDetached) => {
        if (this.textSearchApiService.isSearchTextVisible()) {
          this.textSearchApiService.clearTextSearchHighlights();
          this.textSearchApiService.toggleSearchText();
        }

        const url = this.router.serializeUrl(this.router.createUrlTree(['primary-drawing']));

        window.name = 'PrimaryApplicationWindow';
        const primaryDrawingWindow = window.open(url, '_blank');
        primaryDrawingWindow['stateOptions'] = {
          isPrimaryDrawingDetached: true,
          selectedDrawingId: this.drawingsApi.selectedDrawing()?.id,
          isSearchTextVisible: this.textSearchApiService.isSearchTextVisible(),
        };

        this.router.navigate(['split-window-takeoff']);
      });
  }

  private setupSaveAnnotations() {
    // Success emission from state
    this.graphicalTakeoffFacade.saveAnnotationsSuccess$
      .pipe(
        filter((success) => !!success), // Only listen to when emits true
        takeUntil(this.unsubscribe$)
      )
      .subscribe((_) => {
        this.sharedGraphicalTakeoffApi.cancelRun(true);
        this.openAndEnableBottomPanel();
      });
  }

  private setupAutoRenamePanel(isAutoRenameSnapshotPanelOpen: boolean) {
    if (isAutoRenameSnapshotPanelOpen) {
      this.closeAndDisableBottomPanel();
    } else {
      this.openAndEnableBottomPanel();
    }
  }

  private createRunOnTakeoffStarted() {
    this.coreTakeoffApi.takeoffStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoff) => {
      if (this.activeContainer !== TakeoffContainerType.Specialized) {
        this.closeAndDisableBottomPanel();
      }

      if (takeoff.mode === TakeoffMode.Add && !takeoff.isLinked) {
        this.setTakeoffTool(takeoff.id, takeoff.measureType, takeoff.description);
        this.takeoffAutomaticFittingService.initFittingsGeneration(takeoff.measureType, takeoff.isAssembly === true);
      }
    });
  }

  private resetOnTakeoffFinished() {
    this.coreTakeoffApi.takeoffFinished$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.disableGraphicalTakeoff = false;
      this.openAndEnableBottomPanel();
      this.sharedGraphicalTakeoffApi.cancelRun(true);
      this.takeoffAutomaticFittingService.finalizeFittingGeneration();
    });
  }

  private commitTakeoffOnPanelCommitted() {
    this.coreTakeoffApi.linkedMeasureCommitRequested$
      .pipe(withLatestFrom(this.coreTakeoffApi.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([_, activeTakeoff]) => {
        if (activeTakeoff.mode === TakeoffMode.Add) {
          this.sharedGraphicalTakeoffApi.commitTakeoff();
        }
      });
  }

  private resetRunOnTakeoffMeasureChanged() {
    this.coreTakeoffApi.measureTypeChanged$
      .pipe(
        withLatestFrom(this.coreTakeoffApi.activeTakeoff$),
        filter(([_, takeoff]) => takeoff.mode === TakeoffMode.Add),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([action, takeoff]) => {
        this.setTakeoffTool(takeoff.id, action.measureType, takeoff.description);
        this.takeoffAutomaticFittingService.updateFittingsGeneration(action.measureType);
      });
  }

  private resetRunOnTakeoffQuantityCleared() {
    // Reset the current run when takeoff quantity is cleared
    this.coreTakeoffApi.takeoffQuantityCleared$
      .pipe(withLatestFrom(this.coreTakeoffApi.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([_, takeoff]) => {
        this.setTakeoffTool(takeoff.id, takeoff.measureType, takeoff.description);
        this.takeoffAutomaticFittingService.clearSolutions();
        this.annotationsApi.clearSelectedAnnotations();
      });
  }

  private handleDrawingChanged() {
    this.drawingsApi.selectedDrawing$
      .pipe(
        distinctUntilChanged(this.isDrawingEquivalent),
        takeUntil(this.unsubscribe$),
        withLatestFrom(
          this.takeoffPanelFacade.isTakeoffPanelOpen$,
          this.linkedViewService.linkingProgress$,
          this.sharedGraphicalTakeoffApi.multiPageRunInfo$
        )
      )
      .subscribe(([selectedDrawing, isTakeoffPanelOpen, linkingProgress, multiPageRunInfo]) => {
        this.activeDrawing = selectedDrawing;
        this.isScaleSet = !!this.activeDrawing?.scaleId && this.activeDrawing?.scaleId !== NOT_SET_SCALE_ID;

        if (multiPageRunInfo == null) {
          if (isTakeoffPanelOpen) {
            this.takeoffPanelFacade.takeoffPanelCancelled();
          }

          if ((this.isScaleSet || !selectedDrawing?.isDigitalDrawing) && !linkingProgress) {
            this.openAndEnableBottomPanel();
          } else {
            this.closeAndDisableBottomPanel();
          }
        }
      });
  }

  private handleMultiPageRunToolActivation() {
    this.sharedGraphicalTakeoffApi.multiPageRunInfo$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (this.sharedGraphicalTakeoffApi.isMultiPageRunInProgress()) {
        this.collapseBottomPanel();
        this.isBottomPanelVisible.set(false);
      }
    });
  }

  private isDrawingEquivalent(prev: Drawing, curr: Drawing): boolean {
    if (prev?.id !== curr?.id) {
      return false;
    }

    // Check if scale has been set (changed from not set to set). If scale status changed, we should update
    const prevScaleSet = !!prev?.scaleId && prev?.scaleId !== NOT_SET_SCALE_ID;
    const currScaleSet = !!curr?.scaleId && curr?.scaleId !== NOT_SET_SCALE_ID;
    if (prevScaleSet !== currScaleSet) {
      return false;
    }

    return true;
  }

  onSelectItemIdFromAuditTrail(id: string) {
    this.selectedItemIdFromAuditTrail$.next(id);
  }

  onTakeoffToolbarMenuClicked(panelType: TakeoffContainerType) {
    this.setActiveContainer(panelType);
    this.sharedGraphicalTakeoffApi.cancelRun(true);
  }

  setActiveContainer(container: TakeoffContainerType) {
    if (!this.isBottomPanelOpen || !this.bottomContainerConfig.isContainerVisible) {
      this.isBottomPanelOpen = true;
      this.isBottomPanelVisible.set(true);
      this.activeContainer = container;
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeContainer = container;
  }

  private handleCancelRunSuccess() {
    this.sharedGraphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((data) => {
      // Checking for if the user has:
      // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
      // B. pressed the cancel shortcut key during an active run
      // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
      const runCancelledWithContextMenuUndoCancel = data.isExternal === false;
      const inProgressRunCancelledWithEscapeKey = data.isExternal === undefined && !!data.groupId;
      if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
        this.coreTakeoffApi.cancelTakeoff();
      }
    });
  }

  private saveAnnotationGroups(allData: AnnotationGroupPersistenceData) {
    const updateTakeoffSagaRequest = this.annotationPersistencePreparationService.prepareAnnotationGroupsForPersistence(
      allData,
      this.estimatesApi.selectedEstimateId()
    );
    this.graphicalTakeoffFacade.updateTakeoff(updateTakeoffSagaRequest);
  }

  private deleteLinkedAnnotationGroup(estimateLineItemId: string, annotationGroupId: string) {
    this.takeoffOrchestratorApi.startDeleteTakeoff({
      estimateLineItemIdList: [estimateLineItemId],
      annotationGroupIdList: [annotationGroupId],
      estimateId: this.estimatesApi.selectedEstimateId(),
    });
    this.onToggleSpinner(true);
  }

  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }

  get maxBottomPanelSize(): number {
    // Maximum size is window height minus minimum canvas size
    return window.innerHeight - this.MIN_CANVAS_SIZE;
  }

  private saveTakeoffInProgress(takeoffInProgress: TakeoffInProgress, data: AnnotationGroupPersistenceData) {
    if (takeoffInProgress.takeoffId === this.selectedLineItemId) {
      // using first group: even if the measurement is multi-page, linking is initiated from a single group
      this.linkAnnotationGroupToSelectedLineItem(data.groupsToSave, takeoffInProgress.isLinkToEstimatingStep);
    } else {
      this.takeoffOrchestratorApi.setTakeoffAnnotationGroups(data.groupsToSave as TakeoffAnnotationGroup[]);
      this.coreTakeoffApi.commitTakeoff();
    }
  }

  private linkAnnotationGroupToSelectedLineItem(annotationGroups: AnnotationGroup[], isLinkToEstimatingStep: boolean) {
    this.onToggleSpinner(true);

    // the last annotations group has updated information on annotations for multi-drawing link
    // so we calculate correctly quantities (using allCounts from multiDrawingLink)
    const annotationGroup = annotationGroups[annotationGroups.length - 1];
    const groupQuantities = this.annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);

    const drawingId =
      'multiPageId' in annotationGroup && annotationGroup.multiPageId
        ? annotationGroup.annotations.find((annotation): annotation is AnnotationWith<'multiDrawingLink'> => {
            return Boolean('multiDrawingLink' in annotation && annotation.multiDrawingLink);
          }).multiDrawingLink.allCounts[0].revisionId
        : annotationGroup.drawingId;

    this.takeoffOrchestratorApi.linkLineItemAnnotation({
      estimateLineItemId: this.selectedLineItemId,
      measurementId: ('multiPageId' in annotationGroup && annotationGroup.multiPageId) || annotationGroup.id,
      estimateId: annotationGroup.estimateId,
      count: groupQuantities.countedCount,
      length: groupQuantities.countedLength,
      itemDescription: this.itemDescription,
      annotationSourceName: ('sourceName' in annotationGroup && annotationGroup.sourceName) || undefined,
      drawingId: drawingId,
      annotationGroupsToSave: isLinkToEstimatingStep ? null : annotationGroups,
    });
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  openAndEnableBottomPanel() {
    if (!this.activeDrawing || (!this.isScaleSet && this.activeDrawing.isDigitalDrawing)) {
      return;
    }

    this.disableBottomPanel$.next(false);
    this.isBottomPanelOpen = true;
    this.isSplitDisabled = false;
    this.expandBottomPanel();

    if (this.takeoffContainer) {
      switch (this.activeContainer) {
        case TakeoffContainerType.Library:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Search;
          break;
        case TakeoffContainerType.Favorites:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Favorites;
          break;
        case TakeoffContainerType.CustomItem:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.CustomItem;
          break;
        case TakeoffContainerType.Assemblies:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Assemblies;
          break;
        case TakeoffContainerType.EstimateAssemblies:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.EstimateAssemblies;
          break;
        case TakeoffContainerType.AuditTrail:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
          break;
        case TakeoffContainerType.Recommended:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Recommended;
          break;
        case TakeoffContainerType.Designations:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Designations;
          break;
        case TakeoffContainerType.Specialized:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Specialized;
          break;
      }
    }
  }

  closeAndDisableBottomPanel() {
    this.disableBottomPanel$.next(true);
    this.isBottomPanelOpen = false;
    this.isSplitDisabled = true;
    this.collapseBottomPanel();
    if (this.takeoffContainer) {
      this.takeoffContainer.activeToolbarItem = undefined;
    }
  }

  private collapseBottomPanel() {
    if (this.splitArea && this.splitComponent) {
      this.canvasSplitSize = window.innerHeight - this.BOTTOM_PANEL_MIN_SIZE;
      this.bottomPanelSplitSize = this.BOTTOM_PANEL_MIN_SIZE;
      this.bottomContainerConfig.isContainerVisible = false;
      this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    }
  }

  private expandBottomPanel() {
    if (this.splitArea && this.splitComponent) {
      this.applyLatestSplitSize();
      this.bottomContainerConfig.isContainerVisible = true;
      this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    }
  }

  private applyLatestSplitSize() {
    // Get available height of the container
    const availableHeight = window.innerHeight - this.BREADCRUMB_HEIGHT; // Subtract the breadcrumb height

    // If we have a saved size, use it, otherwise use default
    let bottomPanelSize = this.bottomContainerConfig?.size
      ? this.bottomContainerConfig.size
      : this.DEFAULT_BOTTOM_PANEL_SIZE;

    // Ensure bottom panel doesn't exceed maximum size (window height minus minimum canvas size)
    const maxBottomSize = this.maxBottomPanelSize;
    if (bottomPanelSize > maxBottomSize) {
      bottomPanelSize = maxBottomSize;
      // Update the stored config with the adjusted size
      this.bottomContainerConfig.size = bottomPanelSize;
      this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    }

    // Calculate canvas size as available height minus bottom panel size
    this.canvasSplitSize = availableHeight - bottomPanelSize;
    this.bottomPanelSplitSize = bottomPanelSize;
  }

  onDragEnd(e: { sizes: number[] }) {
    const bottomPanelSize = e.sizes[1];
    const isMinimized = bottomPanelSize === this.BOTTOM_PANEL_MIN_SIZE;
    this.bottomContainerConfig.isContainerVisible = !isMinimized;

    if (!isMinimized) {
      // Make sure we respect the minimum canvas size constraint
      const maxAllowedBottomPanelSize = this.maxBottomPanelSize;
      this.bottomContainerConfig.size = Math.min(bottomPanelSize, maxAllowedBottomPanelSize);
    }

    this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    // Keep isBottomPanelOpen (drives [isPanelOpen] / the h-0 class on the audit trail content)
    // in sync with the split pane's actual size, otherwise a manual drag-to-expand can leave the
    // pane sized correctly while its content stays collapsed.
    this.isBottomPanelOpen = !isMinimized;
    this.isBottomPanelVisible.set(this.bottomContainerConfig.isContainerVisible);

    if (!isMinimized && this.activeContainer === TakeoffContainerType.AuditTrail) {
      this.refreshGridWithoutDataReload();
    }
  }

  private refreshGridWithoutDataReload(): void {
    if (this.activeContainer === TakeoffContainerType.AuditTrail) {
      this.gridRefreshService.triggerGridRefreshWithoutDataReload();
    }
  }

  private setTakeoffTool(estimateLineItemId: string, measureType: ItemMeasureType, itemDescription: string) {
    if (!this.activeDrawing.isDigitalDrawing) {
      return;
    }

    const annotationGroupType =
      measureType === ItemMeasureType.Length
        ? AnnotationGroupType.lengthTakeoff
        : AnnotationGroupType.manualCountTakeoff;

    this.sharedGraphicalTakeoffApi.startTakeoff({
      takeoffId: estimateLineItemId,
      itemDescription,
      annotationGroupType,
      isLinkToEstimatingStep: false,
      presentation: this.linkedDesignation() ? 'none' : 'secondary',
    });
  }

  onActivateDrawingCompareMode(): void {
    this.onToggleSpinner(true);
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(event: { success?: boolean; message: string }): void {
    this.navigationFacade.setIsSidebarShown(true);

    //If message is null then the user pressed cancel, so no error required
    if (event?.message) {
      event.success
        ? this.toastService.success(event.message, null, 5000)
        : this.toastService.error(event.message, null, 5000);
    }
    this.onToggleSpinner(false);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible.set(value);
  }

  private setDetailWhenIsLinkToEstimateStep() {
    this.sharedGraphicalTakeoffApi.takeoffInProgress$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((takeoffInProgress: TakeoffInProgress): void => {
        const isTakeoffInProgress = Boolean(takeoffInProgress);

        if (isTakeoffInProgress) {
          if (this.activeContainer !== TakeoffContainerType.Specialized) {
            this.closeAndDisableBottomPanel();
          }
        } else {
          this.openAndEnableBottomPanel();
        }
      });
  }

  private closeAndOpenBottomPanelDuringLinkedView() {
    this.linkedViewService.linkingProgress$
      ?.pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((linkingProgress) => {
        switch (linkingProgress) {
          case LinkedViewStep.addingFirstLink:
          case LinkedViewStep.addingSecondLink:
            this.closeAndDisableBottomPanel();
            break;
          default:
            this.openAndEnableBottomPanel();
            break;
        }
      });
  }

  ngOnDestroy(): void {
    this.takeoffOrchestratorApi.disconnectTakeoffHub(this.selectedEstimateId, this.userId, this.transactionId);
    this.unsubscribe$.next();

    // Remove window resize listener
    window.removeEventListener('resize', this.handleWindowResize.bind(this));

    const canvasOnlyTypes = [
      AutocountContextType.DrawingPrimarySearch,
      AutocountContextType.DrawingSecondarySearch,
      AutocountContextType.ReviewingOnDrawing,
      AutocountContextType.AddingMissedSymbols,
    ];
    if (canvasOnlyTypes.includes(this.autocountFacade.activeContext()?.type)) {
      this.autocountFacade.resetContext();
    }
  }

  /**
   * Handle window resize events to adjust split areas
   */
  private handleWindowResize(): void {
    if (this.isBottomPanelOpen && this.bottomContainerConfig.isContainerVisible) {
      this.applyLatestSplitSize();
    }
  }
}
