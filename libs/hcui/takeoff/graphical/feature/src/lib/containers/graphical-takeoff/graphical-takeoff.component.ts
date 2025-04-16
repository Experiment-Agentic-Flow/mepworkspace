import { Component, OnDestroy, OnInit, QueryList, signal, Signal, ViewChild, ViewChildren } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  DescriptionByTakeoffIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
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
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { cloneDeep } from 'lodash';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../takeoff-graphical-flags';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss'],
  providers: [TakeoffPanelFacade, TakeoffAutomaticFittingService],
  standalone: false,
})
export class GraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffContainerComponent) takeoffContainer: TakeoffContainerComponent;
  @ViewChild(SplitComponent) splitComponent: SplitComponent;
  @ViewChildren(SplitAreaDirective) splitArea: QueryList<SplitAreaDirective>;

  activeBottomPanel: TakeoffBottomPanelType;
  activeDrawing: any = {}; //Needed here
  isBottomPanelOpen = false;
  isSplitDisabled = false;
  defaultCanvasSplit = 70;
  defaultBottomPanelSplit = 30;
  defaultCollapsedBottomPanelSplitPixel = 46;
  canvasSplitSize: number;
  bottomPanelSplitSize: number;
  readonly isDrawingCompareAlignmentInProgress = this.drawingCompareApi.isAlignmentInProgress;
  isScaleSet = false;
  selectedEstimateId = null;
  transactionId: string;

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

  isScaleChangeEnabled: Signal<boolean> = signal(false); //this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_ScaleChange);

  constructor(
    private annotationsApi: AnnotationsApi,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private autocountFacade: AutocountFacade,
    private autoRenameApi: AutoRenameApi,
    private canvasManager: CanvasManager,
    private drawingCompareApi: DrawingCompareApi,
    private estimatesApi: EstimatesApi,
    private linkedViewService: LinkedViewService,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private localStorageService: LocalStorageService,
    private navigationFacade: NavigationFacade,
    private router: Router,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private mepDialogService: MepDialogService,
    private takeoffAutomaticFittingService: TakeoffAutomaticFittingService,
    private takeoffPanelFacade: TakeoffPanelFacade,
    private toastService: MepToastService,
    public drawingSnackbarService: DrawingCanvasSnackbarService,
    public stateService: StateService,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi,
    private featureFlagsApi: FeatureFlagsApi,
    private drawingsApi: DrawingsApi
  ) {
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
          this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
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

    this.drawingsApi.scaleChangeRequested$
      .pipe(
        filter((scaleChange) => !!scaleChange),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(({ changeScaleRequest: { scale, drawing, scaleMultiplier } }) => {
        if (this.isScaleChangeEnabled()) {
          this.takeoffOrchestratorApi.updateTakeoffByScaleChange(scale, drawing.id, scaleMultiplier);
        } else {
          this.drawingsApi.setScaleOnDrawing(scale, drawing, scaleMultiplier);
        }
      });

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
        if (
          data.groupsToCreate.length === 1 &&
          data.groupsToUpdate.length === 0 &&
          data.groupIdsToDelete.length === 0
        ) {
          this.coreTakeoffFacade.commitTakeoff();
        } else {
          this.saveAnnotationGroups(data);
        }
      });
  }

  ngOnInit() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoff) => {
      this.disableGraphicalTakeoff = takeoff.isLinked || takeoff.mode === TakeoffMode.Edit;
    });

    // Takeoff / Annotations orchestration streams.
    // Alternatively these could be handled via graphical orchestration effects rather than here within the container
    this.createRunOnTakeoffStarted();
    this.resetRunOnTakeoffMeasureChanged();
    this.resetRunOnTakeoffQuantityCleared();
    this.resetOnTakeoffFinished();
    this.updateTakeoffCountOnAnnotationDrawn();
    this.updateTakeoffLengthOnAnnotationDrawn();

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `graphical-takeoff-slider-user-state-${userId}`)
      )
      .subscribe((storageKey) => (this.splitSizeStorageKey = storageKey));

    this.applyLatestSplitSize();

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
        this.transactionId = Guid.create().toString();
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

    this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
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
        primaryDrawingWindow['stateOptions'] = { isPrimaryDrawingDetached: true };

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
    this.stateService.selectedDrawing$
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$),
        withLatestFrom(this.takeoffPanelFacade.isTakeoffPanelOpen$, this.linkedViewService.linkingProgress$)
      )
      .subscribe(([selectedDrawing, isTakeoffPanelOpen, linkingProgress]) => {
        this.activeDrawing = selectedDrawing;

        this.isScaleSet = !!this.activeDrawing?.scaleId && this.activeDrawing?.scaleId !== NOT_SET_SCALE_ID;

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
      });
  }

  private updateLineItemAnnotationGroup({ annotationGroup, countedCount, countedLength, idsToDelete, actionType }) {
    const annotationDetails = {
      annotationGroup: annotationGroup,
      countedCount: countedCount,
      countedLength: countedLength,
    };

    if (this.isUpdateFaultToleranceEnabled()) {
      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: annotationGroup.estimateId,
        estimateLineItemQuantityUpdates: [
          { estimateLineItemId: annotationGroup.estimateLineItemId, length: countedLength, count: countedCount },
        ],
        annotationGroups: [annotationGroup],
      };
      this.graphicalTakeoffFacade.updateTakeoff(updateTakeoffInformation, actionType);
    } else {
      this.graphicalTakeoffFacade.updateLineItemByChangingAnnotationGroup(idsToDelete, annotationDetails);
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

  onTakeoffToolbarMenuClicked(panelType: TakeoffBottomPanelType) {
    this.setActiveBottomPanel(panelType);
    this.sharedGraphicalTakeoffApi.cancelRun(true);
  }

  setActiveBottomPanel(panel: TakeoffBottomPanelType) {
    if (!this.isBottomPanelOpen) {
      this.isBottomPanelOpen = true;
      this.expandBottomPanel();
      this.activeBottomPanel = panel;
      return;
    }

    if (this.activeBottomPanel === panel) {
      this.isBottomPanelOpen = false;
      this.activeBottomPanel = undefined;
      this.takeoffContainer.activeToolbarItem = undefined;
      this.collapseBottomPanel();
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeBottomPanel = panel;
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
      groupsToCreate: [],
      groupsToUpdate: [],
      groupIdsToDelete: allData.groupIdsToDelete, // at the moment this only includes unlinked groups (linked groups are handled via prompt with confirmation)
      takeoffIdsToDelete: [],
      actionType: allData.actionType,
    };

    allData.groupsToCreate.forEach((groupToCreate) => {
      if (groupToCreate.estimateLineItemId) {
        this.saveLinkedAnnotationGroup(groupToCreate, allData.takeoffIdsToDelete, allData.actionType);
      } else {
        unlinkedPersistenceData.groupsToCreate.push(groupToCreate);
      }
    });

    allData.groupsToUpdate.forEach((groupToUpdate) => {
      if (groupToUpdate.estimateLineItemId) {
        this.saveLinkedAnnotationGroup(groupToUpdate, allData.takeoffIdsToDelete, allData.actionType);
      } else {
        unlinkedPersistenceData.groupsToUpdate.push(groupToUpdate);
      }
    });

    this.annotationsApi.persistGroups(unlinkedPersistenceData);
  }

  private saveLinkedAnnotationGroup(annotationGroup: AnnotationGroup, lineItemIdsToDelete: string[], actionType?: any) {
    const qty = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
    this.updateLineItemAnnotationGroup({
      annotationGroup,
      countedCount: qty.countedCount,
      countedLength: qty.countedLength,
      idsToDelete: lineItemIdsToDelete,
      actionType: actionType,
    });
  }

  private deleteLinkedAnnotationGroup(estimateLineItemId: string, annotationGroupId: string) {
    this.stateService.startDeleteTakeoff({
      estimateLineItemIdList: [estimateLineItemId],
      annotationGroupIdList: [annotationGroupId],
      estimateId: this.estimatesApi.selectedEstimateId(),
      transactionId: this.transactionId,
    });
    this.onToggleSpinner(true);
  }

  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }

  onScaleChanged = (scaleData) =>
    this.updateEstimateItemsForScaleChange(scaleData.activeDrawing?.id, scaleData.scaleMultiplier);

  updateEstimateItemsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.stateService.updateScale(drawingId, scaleMultiplier);
    }
  }

  onAnnotationLinkBtnClicked() {
    this.onToggleSpinner(true);

    let groupQuantities = this.annotationQuantityProcessor.getGroupQuantities(this.selectedAnnotationGroup);

    this.stateService.linkLineItemAnnotation({
      estimateLineItemId: this.selectedLineItemId,
      annotationGroupId: this.selectedAnnotationGroup.id,
      estimateId: this.selectedAnnotationGroup.estimateId,
      count: groupQuantities.countedCount,
      length: groupQuantities.countedLength,
      itemDescription: this.itemDescription,
      annotationSourceName: this.selectedAnnotationGroup.sourceName,
    });
  }

  onAnnotationLinkCancelled(): void {
    this.canvasManager.setAllObjectsSelectionBehavior();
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
    this.expandBottomPanel();

    if (this.takeoffContainer) {
      switch (this.activeBottomPanel) {
        case TakeoffBottomPanelType.Library:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Search;
          break;
        case TakeoffBottomPanelType.Favorites:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Favorites;
          break;
        case TakeoffBottomPanelType.CustomItem:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.CustomItem;
          break;
        case TakeoffBottomPanelType.EstimateAssemblies:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.EstimateAssemblies;
          break;
        case TakeoffBottomPanelType.AuditTrail:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.AuditTrail;
          break;
        case TakeoffBottomPanelType.Recommended:
          this.takeoffContainer.activeToolbarItem = ToolbarOptions.Recommended;
          break;
      }
    }
  }

  closeAndDisableBottomPanel() {
    this.disableBottomPanel$.next(true);
    this.isBottomPanelOpen = false;
    this.collapseBottomPanel();
    if (this.takeoffContainer) {
      this.takeoffContainer.activeToolbarItem = undefined;
    }
  }

  private collapseBottomPanel() {
    if (this.splitArea && this.splitComponent) {
      this.splitComponent.unit = 'pixel';
      this.bottomPanelSplitSize = this.defaultCollapsedBottomPanelSplitPixel;
      this.isSplitDisabled = true;
    }
  }

  private expandBottomPanel() {
    if (this.splitArea && this.splitComponent) {
      this.splitComponent.unit = 'percent';
      this.applyLatestSplitSize();
      this.isSplitDisabled = false;
    }
  }

  private applyLatestSplitSize() {
    const previousSplitSize = this.localStorageService.get<number>(this.splitSizeStorageKey);
    this.canvasSplitSize = previousSplitSize ? 100 - previousSplitSize : this.defaultCanvasSplit;
    this.bottomPanelSplitSize = previousSplitSize ? previousSplitSize : this.defaultBottomPanelSplit;
  }

  onDragEnd(e: { sizes: number[] }) {
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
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
    this.unsubscribe$.next();
  }
}
