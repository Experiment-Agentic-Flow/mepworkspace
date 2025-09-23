import {
  AfterViewInit,
  Component,
  effect,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  signal,
  Signal,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  CommonContinuationPointProps,
  DescriptionByTakeoffIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager, LinkedViewService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffContainerComponent } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem, TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffContainersStorage, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { cloneDeep } from 'lodash';
import { BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../takeoff-graphical-flags';

export const GRAPHICAL_CONTAINERS_STORAGE_KEY = 'graphical-takeoff-containers-user-state';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss'],
  providers: [TakeoffPanelFacade, TakeoffAutomaticFittingService],
  standalone: false,
})
export class GraphicalTakeoffComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(TakeoffContainerComponent) takeoffContainer: TakeoffContainerComponent;
  @ViewChild(SplitComponent) splitComponent: SplitComponent;
  @ViewChildren(SplitAreaDirective) splitArea: QueryList<SplitAreaDirective>;

  private annotationsApi = inject(AnnotationsApi);
  private annotationQuantityProcessor = inject(AnnotationQuantityProcessor);
  private autocountFacade = inject(AutocountFacade);
  private autoRenameApi = inject(AutoRenameApi);
  private canvasManager = inject(CanvasManager);
  private drawingCompareApi = inject(DrawingCompareApi);
  private estimatesApi = inject(EstimatesApi);
  private linkedViewService = inject(LinkedViewService);
  private coreTakeoffFacade = inject(CoreTakeoffFacade);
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
  private featureFlagsApi = inject(FeatureFlagsApi);
  private drawingsApi = inject(DrawingsApi);
  public drawingSnackbarService = inject(DrawingCanvasSnackbarService);
  public stateService = inject(StateService);
  private mepAuthenticationApi = inject(AuthenticateApi);
  private gridRefreshService = inject(GridRefreshService);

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
  isSpinnerVisible = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$ = this.isSpinnerVisible.asObservable();
  selectedItemIdFromAuditTrail$: BehaviorSubject<string> = new BehaviorSubject(undefined);
  annotationGroups: AnnotationGroup[];
  estimateLineItem: EstimateLineItem;
  userId: string;
  username: string;
  unsubscribe$ = new Subject<void>();
  selectedLineItemId: string;
  itemDescription: string;
  selectedAnnotationGroup: AnnotationGroup = null;
  disableGraphicalTakeoff = false;
  showBottomPanel$ = this.autocountFacade.activeContextRequiresCanvas$.pipe(
    map((autocountContextRequiresCanvas) => {
      return !autocountContextRequiresCanvas;
    })
  );
  isUpdateFaultToleranceEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_FaultToleranceUpdate
  );
  private readonly isSplitAuditTrailEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_ImproveAuditTrailVisibility
  );
  showExpandCollapseButton = this.isSplitAuditTrailEnabled();

  readonly isChangeScaleInProgress$ = this.drawingsApi.isChangeScaleInProgress$.pipe(
    map((isChangeScaleInProgress) => isChangeScaleInProgress && this.drawingsApi.showSpinnerDuringScaleChange)
  );
  bottomContainerConfig: TakeoffContainersStorage;
  isBottomPanelVisible = signal<boolean | undefined>(undefined);

  constructor() {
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
        if (this.sharedGraphicalTakeoffApi.takeoffInProgress()) {
          this.coreTakeoffFacade.commitTakeoff(data.groupsToSave);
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
  }

  ngAfterViewInit(): void {
    this.isBottomPanelVisible.set(this.bottomContainerConfig.isContainerVisible);
  }

  ngOnInit() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoff) => {
      this.disableGraphicalTakeoff = takeoff.isLinked || takeoff.mode === TakeoffMode.Edit;
      this.coreTakeoffFacade.setGraphicalTakeoff(true);
    });

    // Takeoff / Annotations orchestration streams.
    // Alternatively these could be handled via graphical orchestration effects rather than here within the container
    this.createRunOnTakeoffStarted();
    this.resetRunOnTakeoffMeasureChanged();
    this.resetRunOnTakeoffQuantityCleared();
    this.resetOnTakeoffFinished();
    this.endRun();
    this.updateTakeoffCountOnAnnotationDrawn();
    this.updateTakeoffLengthOnAnnotationDrawn();
    this.handleMultiPageRunToolActivation();

    combineLatest([
      this.stateService.isLineItemReplaced$,
      this.stateService.selectedLineItem$,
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
        this.stateService.updateDescriptionsByTakeoffIds(payload);
      });

    this.stateService.selectedEstimateId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.stateService.annotationGroups$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
    });

    this.setupSaveAnnotations();

    this.stateService.selectedLineItem$
      .pipe(
        filter((item) => !!item),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((lineItem) => {
        this.estimateLineItem = cloneDeep(lineItem);
      });

    combineLatest([this.stateService.userId$, this.stateService.userName$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([userId, username]) => {
        this.userId = userId;
        this.username = username;
      });

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
      .pipe(take(1))
      .subscribe(([selectedEstimateId, userId]) => {
        this.userId = userId;
        this.takeoffOrchestratorApi.createTakeoffHubConnection(selectedEstimateId, userId, this.transactionId);
      });

    this.stateService.linkErrorInformation$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((linkErrorInformation) => linkErrorInformation != null)
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
      });

    this.stateService.linkSuccessResult$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((linkSuccessResult) => linkSuccessResult?.success)
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
        this.sharedGraphicalTakeoffApi.clearTakeoffInProgress();
      });

    this.stateService.selectedAnnotationGroup$
      ?.pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedAnnotationGroup) => {
        this.selectedAnnotationGroup = selectedAnnotationGroup;
      });

    combineLatest([this.stateService.isDeleteTakeoffSuccessfully$, this.stateService.deleteErrorInformation$])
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

    this.stateService.linkAnnotation$.pipe(takeUntil(this.unsubscribe$)).subscribe((linkAnnotation) => {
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
        canDraw: false,
      });
    });

    this.setActiveContainer(TakeoffContainerType.AuditTrail);
  }

  private splitPrimaryDrawingWindow() {
    this.stateService.isPrimaryDrawingDetached$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((isPrimaryDrawingDetached) => isPrimaryDrawingDetached)
      )
      .subscribe((isPrimaryDrawingDetached) => {
        const url = this.router.serializeUrl(this.router.createUrlTree(['primary-drawing']));

        window.name = 'PrimaryApplicationWindow';
        const primaryDrawingWindow = window.open(url, '_blank');
        primaryDrawingWindow['stateOptions'] = {
          isPrimaryDrawingDetached: true,
          selectedDrawingId: this.drawingsApi.selectedDrawing()?.id,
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
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoff) => {
      this.closeAndDisableBottomPanel();

      if (takeoff.mode === TakeoffMode.Add && !takeoff.isLinked) {
        this.setTakeoffTool(takeoff.id, takeoff.measureType, takeoff.description);
        this.takeoffAutomaticFittingService.initFittingsGeneration(takeoff.measureType, takeoff.isAssembly === true);
      }
    });
  }

  private resetOnTakeoffFinished() {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoff) => {
      this.disableGraphicalTakeoff = false;
      this.openAndEnableBottomPanel();
      this.sharedGraphicalTakeoffApi.cancelRun(true);
      this.takeoffAutomaticFittingService.finalizeFittingGeneration();
    });
  }

  private endRun() {
    this.coreTakeoffFacade.panelCommitted$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.coreTakeoffFacade.activeTakeoff$))
      .subscribe(([_, activeTakeoff]) => {
        if (activeTakeoff.isLinked && activeTakeoff.mode === TakeoffMode.Add) {
          this.sharedGraphicalTakeoffApi.endRun();
        } else {
          this.coreTakeoffFacade.commitTakeoff();
        }
      });
  }

  private resetRunOnTakeoffMeasureChanged() {
    this.coreTakeoffFacade.measureTypeChanged$
      .pipe(
        withLatestFrom(this.coreTakeoffFacade.activeTakeoff$),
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
    this.coreTakeoffFacade.takeoffQuantityCleared$
      .pipe(withLatestFrom(this.coreTakeoffFacade.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([_, takeoff]) => {
        this.setTakeoffTool(takeoff.id, takeoff.measureType, takeoff.description);
        this.takeoffAutomaticFittingService.clearSolutions();
      });
  }

  private updateTakeoffCountOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntil(this.unsubscribe$)).subscribe((qty) => {
      this.coreTakeoffFacade.updateTakeoffCount(qty?.countedCount || null);
    });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$.pipe(takeUntil(this.unsubscribe$)).subscribe((qty) => {
      this.coreTakeoffFacade.updateTakeoffLength(qty?.countedLength || null);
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

          if (
            (this.isScaleSet || !selectedDrawing?.isDigitalDrawing) &&
            (linkingProgress === undefined ||
              linkingProgress === LinkedViewStep.notStarted ||
              linkingProgress === LinkedViewStep.secondLinkAdded)
          ) {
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

  private updateLineItemsAnnotationGroups(
    updateLineItemsAnnotationGroupsBatch: {
      annotationGroup: AnnotationGroup;
      annotationIdsToDelete: string[];
      actionType?: any;
      qty: Quantities;
    }[]
  ) {
    if (this.isUpdateFaultToleranceEnabled()) {
      const uniqueItemsMap = updateLineItemsAnnotationGroupsBatch.reduce(
        (accumulator, item) => {
          const itemId = item.annotationGroup.estimateLineItemId;
          const currentCount = item.qty.countedCount;
          const currentLength = item.qty.countedLength;

          // Invariant: For any given itemId, the last duplicate (there are elements from the array
          // that could have the same itemId) has the highest count/length.
          // Therefore, we simply overwrite on each occurrence so the last one wins.
          accumulator[itemId] = {
            itemId,
            count: currentCount,
            length: currentLength,
          };
          return accumulator;
        },
        {} as { [itemId: string]: { itemId: string; count: number; length: number } }
      );

      const distinctLineItemUpdates = Object.values(uniqueItemsMap).map((item) => ({
        estimateLineItemId: item.itemId,
        length: item.length,
        count: item.count,
      }));

      const allAnnotationGroups = updateLineItemsAnnotationGroupsBatch.map((item) => item.annotationGroup);

      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: updateLineItemsAnnotationGroupsBatch[0].annotationGroup.estimateId,
        annotationIdsToDelete: updateLineItemsAnnotationGroupsBatch[0].annotationIdsToDelete,
        estimateLineItemQuantityUpdates: distinctLineItemUpdates,
        annotationGroups: allAnnotationGroups,
      };

      this.graphicalTakeoffFacade.updateTakeoff(
        updateTakeoffInformation,
        updateLineItemsAnnotationGroupsBatch[0].actionType
      );
    } else {
      const batchToSend: {
        annotationIdsToDelete: string[];
        annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
      }[] = [];

      updateLineItemsAnnotationGroupsBatch.forEach((data) => {
        batchToSend.push({
          annotationIdsToDelete: data.annotationIdsToDelete,
          annotationDetails: {
            annotationGroup: data.annotationGroup,
            countedCount: data.qty.countedCount,
            countedLength: data.qty.countedLength,
          },
        });
      });
      this.graphicalTakeoffFacade.updateLineItemsByChangingAnnotationGroups(batchToSend);
    }
  }

  onSelectItemIdFromAuditTrail(id: string) {
    this.selectedItemIdFromAuditTrail$.next(id);
  }

  onDuplicateItemPanelOpenChangeFromAuditTrail(isOpen: boolean) {
    if (isOpen) {
      this.closeAndDisableBottomPanel();
    } else {
      this.openAndEnableBottomPanel();
    }
  }

  onTakeoffToolbarMenuClicked(panelType: TakeoffContainerType) {
    this.setActiveContainer(panelType);
    this.sharedGraphicalTakeoffApi.cancelRun(true);
  }

  setActiveContainer(container: TakeoffContainerType) {
    if (!this.isBottomPanelOpen || !this.bottomContainerConfig.isContainerVisible) {
      this.isBottomPanelVisible.set(true);
      this.activeContainer = container;
      return;
    }

    if (this.activeContainer === container && !this.isSplitAuditTrailEnabled()) {
      this.isBottomPanelOpen = false;
      this.activeContainer = undefined;
      this.takeoffContainer.activeToolbarItem = undefined;
      this.collapseBottomPanel();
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
        this.coreTakeoffFacade.cancelTakeoff();
      }
    });
  }

  private saveAnnotationGroups(allData: AnnotationGroupPersistenceData) {
    // save linked groups individually and remember unlinked groups to batch save via AnnotationsFacade
    const unlinkedPersistenceData: AnnotationGroupPersistenceData = {
      groupsToSave: [],
      groupIdsToDelete: allData.groupIdsToDelete, // at the moment this only includes unlinked groups (linked groups are handled via prompt with confirmation)
      takeoffIdsToDelete: [],
      actionType: allData.actionType,
    };

    const updateLineItemsAnnotationGroupsBatch: {
      annotationGroup: AnnotationGroup;
      annotationIdsToDelete: string[];
      actionType?: any;
      qty: Quantities;
    }[] = [];

    allData.groupsToSave.forEach((groupToSave) => {
      if (groupToSave.estimateLineItemId) {
        updateLineItemsAnnotationGroupsBatch.push({
          annotationGroup: groupToSave,
          annotationIdsToDelete: allData.annotationIdsToDelete,
          actionType: allData.actionType,
          qty: this.annotationQuantityProcessor.getGroupQuantities(groupToSave),
        });
      } else {
        unlinkedPersistenceData.groupsToSave.push(groupToSave);
      }
    });

    this.updateLineItemsAnnotationGroups(updateLineItemsAnnotationGroupsBatch);
    this.annotationsApi.persistGroups(unlinkedPersistenceData);
  }

  private deleteLinkedAnnotationGroup(estimateLineItemId: string, annotationGroupId: string) {
    this.stateService.startDeleteTakeoff({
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

  onAnnotationLinkBtnClicked() {
    this.onToggleSpinner(true);

    let groupQuantities = this.annotationQuantityProcessor.getGroupQuantities(this.selectedAnnotationGroup);

    const drawingId = this.selectedAnnotationGroup.multiPageId
      ? (
          this.selectedAnnotationGroup.annotations.find(
            (annotation: Annotation) => 'multiDrawingLink' in annotation && annotation.multiDrawingLink
          ) as CommonContinuationPointProps
        )?.multiDrawingLink.allCounts[0].revisionId
      : this.selectedAnnotationGroup.drawingId;

    this.stateService.linkLineItemAnnotation({
      estimateLineItemId: this.selectedLineItemId,
      measurementId: this.selectedAnnotationGroup.multiPageId
        ? this.selectedAnnotationGroup.multiPageId
        : this.selectedAnnotationGroup.id,
      estimateId: this.selectedAnnotationGroup.estimateId,
      count: groupQuantities.countedCount,
      length: groupQuantities.countedLength,
      itemDescription: this.itemDescription,
      annotationSourceName: this.selectedAnnotationGroup.sourceName,
      drawingId: drawingId,
    });
  }

  onAnnotationLinkCancelled(): void {
    this.canvasManager.setAllObjectsSelectionBehavior();
    this.sharedGraphicalTakeoffApi.clearTakeoffInProgress();
    this.drawingSnackbarService.toggleAnnotationLink(false);

    this.openAndEnableBottomPanel();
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
        case TakeoffContainerType.EstimateAssemblies:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.EstimateAssemblies;
          break;
        case TakeoffContainerType.AuditTrail:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
          break;
        case TakeoffContainerType.Recommended:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Recommended;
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
      canDraw: true,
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
      this.isBottomPanelOpen = false;
      this.collapseBottomPanel();
      event.success
        ? this.toastService.success(event.message, null, 5000)
        : this.toastService.error(event.message, null, 5000);
    }
    this.onToggleSpinner(false);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible.next(value);
  }

  private setDetailWhenIsLinkToEstimateStep() {
    this.sharedGraphicalTakeoffApi.takeoffInProgress$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((takeoffInProgress: TakeoffInProgress): void => {
        const isTakeoffInProgress = Boolean(takeoffInProgress);
        const isLinkingInProgress = Boolean(takeoffInProgress?.isLinkToEstimatingStep);

        if (isTakeoffInProgress) {
          this.closeAndDisableBottomPanel();
        } else {
          this.openAndEnableBottomPanel();
        }

        this.drawingSnackbarService.toggleAnnotationLink(isLinkingInProgress);
      });
  }

  private closeAndOpenBottomPanelDuringLinkedView() {
    this.linkedViewService.linkingProgress$
      ?.pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((linkingProgress) => {
        switch (linkingProgress) {
          case LinkedViewStep.notStarted:
          case LinkedViewStep.secondLinkAdded:
          case undefined:
            this.openAndEnableBottomPanel();
            break;
          case LinkedViewStep.started:
          case LinkedViewStep.firstLinkAdded:
            this.closeAndDisableBottomPanel();
            break;
        }
      });
  }

  ngOnDestroy(): void {
    this.takeoffOrchestratorApi.disconnectTakeoffHub(this.selectedEstimateId, this.userId, this.transactionId);
    this.coreTakeoffFacade.setGraphicalTakeoff(false);
    this.unsubscribe$.next();

    // Remove window resize listener
    window.removeEventListener('resize', this.handleWindowResize.bind(this));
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
