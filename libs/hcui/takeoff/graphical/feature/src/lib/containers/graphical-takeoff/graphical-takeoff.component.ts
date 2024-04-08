import { Component, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';

import { NavigationStart, Router } from '@angular/router';
import { DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DescriptionByTakeoffIds,
  DrawingCompareConfig,
  LegacyAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCanvasSnackbarService, LinkedViewService, ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { NextTakeoff, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffBottomPanelComponent } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import cloneDeep from 'lodash/cloneDeep';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss'],
  providers: [TakeoffPanelFacade, TakeoffAutomaticFittingService],
})
export class GraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffBottomPanelComponent) takeoffBottomPanel: TakeoffBottomPanelComponent;
  @ViewChild(SplitComponent) splitComponent: SplitComponent;
  @ViewChildren(SplitAreaDirective) splitArea: QueryList<SplitAreaDirective>;

  activeBottomPanel: TakeoffBottomPanelType;
  activeDrawing: any = {}; //Needed here
  activeToolbarItem = undefined;
  isBottomPanelOpen = false;
  isSplitDisabled = false;
  defaultCanvasSplit = 70;
  defaultBottomPanelSplit = 30;
  defaultCollapsedBottomPanelSplitPixel = 46;
  canvasSplitSize: number;
  bottomPanelSplitSize: number;
  drawingViewToolbarPosition = 'top';
  isDrawingCompareMode = false;
  isScaleSet = false;
  selectedEstimateId = null;
  summaryRouterLink = '/summary';

  disableBottomPanel$ = new BehaviorSubject(false);
  selectedEstimateLineItem: EstimateLineItem;
  drawingCompareConfig: DrawingCompareConfig;
  private splitSizeStorageKey: string;
  isSpinnerVisible = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$ = this.isSpinnerVisible.asObservable();
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showRecommendedTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  selectedItemIdFromAuditTrail$: BehaviorSubject<string> = new BehaviorSubject(undefined);
  annotationGroups: AnnotationGroup[];
  isAnnotationDetailsPanelOpen = true;
  isCanvasToolbarDisabled = false;
  estimateLineItem: EstimateLineItem;
  userId: string;
  username: string;
  unsubscribe$ = new Subject<void>();
  selectedLineItemId: string;
  itemDescription: string;
  selectedAnnotationGroup: AnnotationGroup = null;
  disableGraphicalTakeoff = false;
  isSaveEditedAssembliesEnabled: boolean;
  autoTakeoffSnackbarBottom: string;

  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsFacade: AnnotationsFacade,
    private autocountFacade: AutocountFacade,
    private autoRenameApi: AutoRenameApi,
    private canvasManager: CanvasManager,
    private linkedViewService: LinkedViewService,    
    private coreTakeoffFacade: CoreTakeoffFacade,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private localStorageService: LocalStorageService,
    private navigationFacade: NavigationFacade,
    private router: Router,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private takeoffAutomaticFittingService: TakeoffAutomaticFittingService,
    private takeoffPanelFacade: TakeoffPanelFacade,
    private toastService: MepToastService,
    private toolsProvider: ToolsProvider,
    public drawingSnackbarService: DrawingCanvasSnackbarService,
    public stateService: StateService
  ) {
    this.handleDrawingChanged();
    this.setDetailWhenIsLinkToEstimateStep();
    this.closeAndOpenBottomPanelDuringReviewOnDrawing();
    this.closeAndOpenBottomPanelDuringLinkedView();

    //We need this code for the breadcrumb component. When you click on the name of an estimate in the breadcrumb, a navigation starts with the following path: /estimate-takeoff/audit-trail.
    //And when the navigation starts we have to set activeBottomPanel with AuditTrail.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart && event.url == '/estimate-takeoff/audit-trail'),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (this.activeToolbarItem !== ToolbarOptions.AuditTrail) {
          this.onTakeOffToolbarAuditTrail();
          this.activeToolbarItem = ToolbarOptions.AuditTrail;
        }
      });
  }

  ngOnInit() {
    combineLatest([
      this.takeoffPanelFacade.isTakeoffPanelOpenForEdit$,
      this.takeoffPanelFacade.isTakeoffPanelOpenForLinking$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([isTakeoffPanelOpenForEdit, isTakeoffPanelOpenForLinking]) => {
        this.disableGraphicalTakeoff = isTakeoffPanelOpenForEdit || isTakeoffPanelOpenForLinking;
      });

    // Takeoff / Annotations orchestration streams.
    // Alternatively these could be handled via graphical orchestration effects rather than here within the container
    this.createRunOnTakeoffStarted();
    this.resetRunOnTakeoffMeasureChanged();
    this.resetRunOnTakeoffQuantityCleared();
    this.resetOnTakeoffFinished();
    this.updateTakeoffCountOnAnnotationDrawn();
    this.updateTakeoffLengthOnAnnotationDrawn();
    this.onTakeOffToolbarAuditTrail();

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

    this.showHvacTakeoff$ = combineLatest([
      this.stateService.hvacIndustryEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      map(([hvacIndustryEnabled, selectedEstimate]) => {
        return hvacIndustryEnabled && selectedEstimate && selectedEstimate?.industry === DiscriminatorIndustry.HVAC;
      })
    );

    this.showAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
    ]).pipe(
      map(([isAssembliesTakeoffEnabled, selectedEstimate]) => {
        return isAssembliesTakeoffEnabled && selectedEstimate?.industry !== DiscriminatorIndustry.HVAC;
      })
    );

    this.showEstimateAssembliesTakeoff$ = combineLatest([
      this.stateService.isAssembliesTakeoffEnabled$,
      this.stateService.selectedEstimate$,
      this.stateService.featureSaveEditedAssembly$,
    ]).pipe(
      filter(([_, selectedEstimate, __]) => Boolean(selectedEstimate)),
      map(([isAssembliesTakeoffEnabled, _, featureSaveEditedAssembly]) => {
        return isAssembliesTakeoffEnabled && featureSaveEditedAssembly;
      })
    );

    this.showRecommendedTakeoff$ = combineLatest([
      this.stateService.selectedEstimate$,
      this.stateService.featureRecommendedTakeoff$,
    ]).pipe(
      filter(([selectedEstimate, _]) => Boolean(selectedEstimate)),
      map(([selectedEstimate, featureRecommendedTakeoff]) => {
        return selectedEstimate.industry === DiscriminatorIndustry.Electrical && featureRecommendedTakeoff;
      })
    );

    this.stateService.featureSaveEditedAssembly$
      .pipe(take(1))
      .subscribe((feature) => (this.isSaveEditedAssembliesEnabled = feature));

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
        this.stateService.createTakeoffHubConnection(selectedEstimateId, userId);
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
        this.sharedGraphicalTakeoffApi.clearNextTakeoff();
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

      const takeoffTool =
        linkAnnotation.lineItemType === AnnotationGroupType.lengthTakeoff
          ? this.toolsProvider.lengthTakeoffAnnotation
          : this.toolsProvider.manualCountTakeoffAnnotation;
      this.sharedGraphicalTakeoffApi.setNextTakeoff({
        takeoffId: this.selectedLineItemId,
        command: takeoffTool,
        isLinkToEstimatingStep: true,
        canDraw: false,
      });
    });
  }

  private splitPrimaryDrawingWindow() {
    this.stateService.isPrimaryDrawingDetached$
      .pipe(
        takeUntil(this.unsubscribe$),
        withLatestFrom(this.stateService.isPrimaryDrawingDetachable$),
        filter(
          ([isPrimaryDrawingDetached, isPrimaryDrawingDetachable]) =>
            isPrimaryDrawingDetached && isPrimaryDrawingDetachable
        )
      )
      .subscribe(([isPrimaryDrawingDetached, _]) => {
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
        this.canvasManager.cancelRun(true);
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

      if (!(<any>takeoff).isInEditMode && !(<any>takeoff).isInLinkingMode) {
        this.setTakeoffTool(takeoff.id, takeoff.measureType, takeoff.description);
      }
      this.takeoffAutomaticFittingService.initFittingsGeneration(takeoff.measureType, takeoff.isAssembly === true);
    });
  }

  private resetOnTakeoffFinished() {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.openAndEnableBottomPanel();
      this.canvasManager.cancelRun(true);
      this.takeoffAutomaticFittingService.finalizeFittingGeneration();
    });
  }

  private resetRunOnTakeoffMeasureChanged() {
    this.coreTakeoffFacade.measureTypeChanged$
      .pipe(withLatestFrom(this.coreTakeoffFacade.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([action, takeoff]) => {
        if (!(<any>takeoff).isInEditMode) {
          this.setTakeoffTool(takeoff.id, action.measureType, takeoff.description);
        }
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
    combineLatest([this.stateService.currentAnnotationLinkedQty$, this.coreTakeoffFacade.isInLinkingMode$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([qty, inLinkingMode]) => {
        if (!inLinkingMode) {
          this.coreTakeoffFacade.updateTakeoffCount(qty?.countedCount || null);
        }
      });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    combineLatest([this.stateService.currentAnnotationLinkedQty$, this.coreTakeoffFacade.isInLinkingMode$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([qty, inLinkingMode]) => {
        if (!inLinkingMode) {
          this.coreTakeoffFacade.updateTakeoffLength(qty?.countedLength || null);
        }
      });
  }

  private handleDrawingChanged() {
    this.stateService.selectedDrawing$
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$),
        withLatestFrom(this.takeoffPanelFacade.isTakeoffPanelOpen$, this.linkedViewService.linkingInProgress$)
      )
      .subscribe(([selectedDrawing, isTakeoffPanelOpen, linkingInProgress]) => {
        this.activeDrawing = selectedDrawing;

        this.isScaleSet = !!this.activeDrawing.scaleId && this.activeDrawing.scaleId !== NOT_SET_SCALE_ID;

        if (isTakeoffPanelOpen) {
          this.takeoffPanelFacade.takeoffPanelCancelled();
        }

        if ((this.isScaleSet || !selectedDrawing.isDigitalDrawing) && ! linkingInProgress) {
          this.openAndEnableBottomPanel();
        } else {
          this.closeAndDisableBottomPanel();
        }
      });
  }

  updateLineItemAnnotationGroup({ annotationGroup, countedCount, countedLength, idsToDelete }) {
    const annotationDetails = {
      annotationGroup: annotationGroup,
      countedCount: countedCount,
      countedLength: countedLength,
    };
    this.graphicalTakeoffFacade.updateLineItemByChangingAnnotationGroup(idsToDelete, annotationDetails);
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

  onTakeOffToolbarSearch() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Library);
  }

  onTakeOffToolbarFavoritesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Favorites);
  }

  onTakeOffToolbarAddCustomItem() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.CustomItem);
  }

  onTakeOffToolbarAuditTrail() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.AuditTrail);
  }

  onTakeoffToolbarHvacTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.HVAC);
  }

  onTakeoffToolbarAssembliesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Assemblies);
  }

  onTakeoffToolbarRecommendedTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.Recommended);
  }

  onTakeoffToolbarEstimateAssembliesTakeoff() {
    this.setActiveBottomPanel(TakeoffBottomPanelType.EstimateAssemblies);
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
      this.activeToolbarItem = undefined;
      this.collapseBottomPanel();
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeBottomPanel = panel;
  }

  onActiveToolbarItemChange() {
    this.canvasManager.cancelRun(true);
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.coreTakeoffFacade.commitTakeoff();
        break;
      }
      case CANVAS_CALLBACK_NAME.cancelRunCallBack: {
        // Checking for if the user has:
        // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
        // B. pressed the cancel shortcut key during an active run
        // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
        const runCancelledWithContextMenuUndoCancel = e.data.isExternal === false;
        const inProgressRunCancelledWithEscapeKey = e.data.isExternal === undefined && !!e.data.groupId;
        if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
          this.coreTakeoffFacade.cancelTakeoff();
        }
        break;
      }
      case CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack: {
        const data = e.data as AnnotationGroupSaveObject[];
        this.saveAnnotationGroups(data);
        break;
      }
    }
  }

  private saveAnnotationGroups(allData: AnnotationGroupSaveObject[]) {
    // save linked groups individually and remember unlinked groups to batch save via AnnotationsFacade
    const allUnlinkedData = allData.filter((data) => {
      const { annotationGroup } = data;
      if (!annotationGroup.estimateLineItemId) {
        return true; // unlinked
      }

      if (data.crudOperation === CrudOperation.save) {
        this.saveLinkedAnnotationGroup(annotationGroup);
      } else if (data.crudOperation === CrudOperation.delete) {
        this.deleteLinkedAnnotationGroup(annotationGroup);
      }

      return false; // linked;
    });

    if (allUnlinkedData.length > 0) {
      this.annotationsFacade.saveAnnotationGroups(allUnlinkedData);
    }
  }

  private saveLinkedAnnotationGroup(annotationGroup: LegacyAnnotationGroup) {
    const qty = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup as AnnotationGroup);
    this.updateLineItemAnnotationGroup({
      annotationGroup: annotationGroup as AnnotationGroup,
      countedCount: qty.countedCount,
      countedLength: qty.countedLength,
      idsToDelete: [],
    });
  }

  private deleteLinkedAnnotationGroup(annotationGroup: LegacyAnnotationGroup) {
    this.onCanvasAnnotationsDeleted({
      annotationGroupIdToDelete: annotationGroup.id,
      itemDescription: annotationGroup.description,
      itemId: annotationGroup.estimateLineItemId,
      takeoffIdsToDelete: [],
    });
  }

  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }

  onCanvasAnnotationsDeleted({ itemId, itemDescription, takeoffIdsToDelete, annotationGroupIdToDelete }) {
    this.stateService.startDeleteTakeoff({
      estimateLineItemId: itemId,
      annotationGroupId: annotationGroupIdToDelete,
      estimateId: this.selectedEstimateId,
    });
    this.onToggleSpinner(true);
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
    this.canvasManager.resetAllAnnotationsSelectionBehavior();
    this.drawingSnackbarService.toggleAnnotationLink(false);
    this.isAnnotationDetailsPanelOpen = true;
    this.isCanvasToolbarDisabled = false;

    this.openAndEnableBottomPanel();
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  openAndEnableBottomPanel() {
    if (!this.isScaleSet && this.activeDrawing.isDigitalDrawing) {
      return;
    }

    this.disableBottomPanel$.next(false);
    this.isBottomPanelOpen = true;
    this.expandBottomPanel();

    switch (this.activeBottomPanel) {
      case TakeoffBottomPanelType.Library:
        this.activeToolbarItem = ToolbarOptions.Search;
        break;
      case TakeoffBottomPanelType.Favorites:
        this.activeToolbarItem = ToolbarOptions.Favorites;
        break;
      case TakeoffBottomPanelType.CustomItem:
        this.activeToolbarItem = ToolbarOptions.CustomItem;
        break;
      case TakeoffBottomPanelType.EstimateAssemblies:
        this.activeToolbarItem = ToolbarOptions.EstimateAssemblies;
        break;
      case TakeoffBottomPanelType.AuditTrail:
        this.activeToolbarItem = ToolbarOptions.AuditTrail;
        break;
    }
  }

  closeAndDisableBottomPanel() {
    this.disableBottomPanel$.next(true);
    this.isBottomPanelOpen = false;
    this.collapseBottomPanel();
    this.activeToolbarItem = undefined;
  }

  private collapseBottomPanel() {
    if (this.splitArea && this.splitComponent) {
      this.splitComponent.unit = 'pixel';
      this.bottomPanelSplitSize = this.defaultCollapsedBottomPanelSplitPixel;
      this.isSplitDisabled = true;
      this.setAutocountSnackbarBottom(this.bottomPanelSplitSize, false);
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
    this.setAutocountSnackbarBottom(this.bottomPanelSplitSize, true);
  }

  onDragEnd(e: { sizes: number[] }) {
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
    this.setAutocountSnackbarBottom(e.sizes[1], true);
  }

  setAutocountSnackbarBottom(value: number, convertFromPercentage: boolean) {
    if (convertFromPercentage) {
      //Move the snackbar closer to the top of the split bar dragger based on the percentage
      const offset = value > 60 ? 45 : value > 50 ? 35 : value > 40 ? 25 : value > 30 ? 15 : 10;
      this.autoTakeoffSnackbarBottom = `calc(${value}% - ${offset}px)`;
    } else {
      //Move the snackbar up 15px to allow for the split bar dragger
      this.autoTakeoffSnackbarBottom = value + 20 + 'px';
    }
  }

  private setTakeoffTool(estimateLineItemId: string, measureType: ItemMeasureType, itemDescription: string) {
    if (!this.activeDrawing.isDigitalDrawing) {
      return;
    }

    const takeoffTool =
      measureType === ItemMeasureType.Length
        ? this.toolsProvider.lengthTakeoffAnnotation
        : this.toolsProvider.manualCountTakeoffAnnotation;
    takeoffTool.tool.itemDescription = itemDescription;

    this.canvasManager.setTakeoffTool(takeoffTool, estimateLineItemId);
  }

  onActivateDrawingCompareMode(config: DrawingCompareConfig): void {
    this.onToggleSpinner(true);
    this.isDrawingCompareMode = true;
    this.drawingCompareConfig = config;
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(event: { success?: boolean; message: string }): void {
    this.isDrawingCompareMode = false;
    this.drawingCompareConfig = undefined;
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
    this.sharedGraphicalTakeoffApi.nextTakeoff$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((nextTakeoff: NextTakeoff): void => {
        const isTakeoffInProgress = Boolean(nextTakeoff);
        const isLinkingInProgress = Boolean(nextTakeoff?.isLinkToEstimatingStep);

        if (isTakeoffInProgress) {
          this.closeAndDisableBottomPanel();
        } else {
          this.openAndEnableBottomPanel();
        }
        this.isCanvasToolbarDisabled = isTakeoffInProgress;
        this.isAnnotationDetailsPanelOpen = !isTakeoffInProgress;

        this.drawingSnackbarService.toggleAnnotationLink(isLinkingInProgress);
      });
  }

  private closeAndOpenBottomPanelDuringReviewOnDrawing() {
    this.autocountFacade.inReviewOnDrawing$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isReviewOnDrawingInProgress) => {
        if (isReviewOnDrawingInProgress) {
          this.closeAndDisableBottomPanel();
        } else {
          this.openAndEnableBottomPanel();
        }
      });
  }

  private closeAndOpenBottomPanelDuringLinkedView() {
    this.linkedViewService.linkingInProgress$?.pipe(takeUntil(this.unsubscribe$)).subscribe((isLinkingViewInProgress) => {
        if (isLinkingViewInProgress) {
          this.closeAndDisableBottomPanel();
        } else {
          this.openAndEnableBottomPanel();
        }
      });
  }

  ngOnDestroy(): void {
    this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
    this.unsubscribe$.next();
  }
}
