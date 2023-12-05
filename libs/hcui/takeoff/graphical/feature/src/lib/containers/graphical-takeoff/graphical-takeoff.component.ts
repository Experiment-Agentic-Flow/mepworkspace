import { Component, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import {
  AssemblyType,
  Catalog,
  DiscriminatorIndustry,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import {
  AutomaticFittingsFacade,
  AutomaticFittingsToggleFacade,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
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
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import {
  ActiveCanvasService,
  CanvasManager,
  NextTakeoff,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCanvasSnackbarService, ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import cloneDeep from 'lodash/cloneDeep';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, pairwise, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss'],
  providers: [TakeoffPanelFacade],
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
  estimateLineItemId: string;

  disableBottomPanel$ = new BehaviorSubject(false);
  selectedEstimateLineItem: EstimateLineItem;
  drawingCompareConfig: DrawingCompareConfig;
  private splitSizeStorageKey: string;
  isSpinnerVisible = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$ = this.isSpinnerVisible.asObservable();
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  showEstimateAssembliesTakeoff$: Observable<boolean>;
  isAutomaticFittings: boolean;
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
  unsubscribeAutomaticFittings$ = new Subject<void>();
  automaticFittingsEnabled = false;
  disableGraphicalTakeoff = false;
  //measure type used for AF code
  measureTypeChanged$ = new BehaviorSubject<{ measureType: ItemMeasureType }>(undefined);
  isSaveEditedAssembliesEnabled: boolean;
  isCanvasVisible = true;
  isAssemblyItemTakeoff$: Observable<boolean>;
  isPrimaryDrawingDetachable: boolean;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsFacade: AnnotationsFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private automaticFittingsToggleFacade: AutomaticFittingsToggleFacade,
    private canvasManager: CanvasManager,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private drawingSnackbarService: DrawingCanvasSnackbarService,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private localStorageService: LocalStorageService,
    private navigationFacade: NavigationFacade,    
    private router: Router,
    private stateService: StateService,
    private toastService: ToastService,
    private toolsProvider: ToolsProvider,
    private takeoffPanelFacade: TakeoffPanelFacade        
  ) {
    stateService.selectedDrawing$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));

    this.setDetailWhenIsLinkToEstimateStep();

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
    this.takeoffPanelFacade.isTakeoffPanelOpenForEdit$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isTakeoffPanelOpenForEdit) => {
        this.disableGraphicalTakeoff = isTakeoffPanelOpenForEdit;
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

    combineLatest([this.graphicalTakeoffFacade.updateScaleSuccess$, this.stateService.isAnnotationGroupUpdated$])
      .pipe(
        filter(
          ([updateScaleSuccess, isAnnotationGroupUpdated]) =>
            (updateScaleSuccess || isAnnotationGroupUpdated) &&
            this.activeBottomPanel === TakeoffBottomPanelType.AuditTrail
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.takeoffBottomPanel?.auditTrail.refreshAuditTrail();
      });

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
      .subscribe(([isLineItemReplaced, selectedLineItem, selectedItemFromAuditTrail]) => {
        const payload: DescriptionByTakeoffIds = {
          takeoffIds: [selectedItemFromAuditTrail],
          description: selectedLineItem.itemDescription,
        };
        this.stateService.updateDescriptionsByTakeoffIds(payload);
      });

    this.stateService.isAnnotationGroupDeleted$
      .pipe(
        filter(
          (isAnnotationGroupDeleted) =>
            isAnnotationGroupDeleted && this.activeBottomPanel === TakeoffBottomPanelType.AuditTrail
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.takeoffBottomPanel?.auditTrail.refreshAuditTrail();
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
      filter(([isAssembliesTakeoffEnabled, selectedEstimate, featureSaveEditedAssembly]) => Boolean(selectedEstimate)),
      map(([isAssembliesTakeoffEnabled, selectedEstimate, featureSaveEditedAssembly]) => {
        return isAssembliesTakeoffEnabled && featureSaveEditedAssembly;
      })
    );

    this.stateService.featureAutomaticFittings$.pipe(take(1)).subscribe((featureAutomaticFittings) => {
      this.isAutomaticFittings = featureAutomaticFittings;
    });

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

    combineLatest([this.stateService.isLinkedSuccessfully$, this.stateService.linkErrorInformation$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([isLinkedSuccessfully, linkErrorInformation]) => isLinkedSuccessfully || linkErrorInformation != null)
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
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
        this.customItemTakeoffFacade.loadCustomItems();
        this.onToggleSpinner(false);
      });

    this.stateService.isAutoRenameSnapshotPanelOpen$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isAutoRenameSnapshotPanelOpen) => {
        this.setupAutoRenamePanel(isAutoRenameSnapshotPanelOpen);
      });

    this.coreTakeoffFacade.measureTypeChanged$.pipe(takeUntil(this.unsubscribe$)).subscribe(this.measureTypeChanged$);

    this.isAssemblyItemTakeoff$ = this.coreTakeoffFacade.takeoffStarted$.pipe(
      map(
        (activeTakeoff) =>
          activeTakeoff.catalog === Catalog.Assemblies || activeTakeoff.catalog === Catalog.AssemblyLibrary
      )
    );

    combineLatest([
      this.stateService.featureDevAutomaticFittingsPreview$,
      this.automaticFittingsToggleFacade.isFittingGenerationEnabled$,
      this.measureTypeChanged$,
      this.isAssemblyItemTakeoff$,
    ])
      .pipe(
        filter(
          ([
            featureDevAutomaticFittingsPreview,
            isFittingGenerationEnabled,
            measureTypeChanged,
            isAssemblyItemTakeoff,
          ]) => featureDevAutomaticFittingsPreview && isFittingGenerationEnabled != null
        ),
        map(
          ([
            featureDevAutomaticFittingsPreview,
            isFittingGenerationEnabled,
            measureTypeChanged,
            isAssemblyItemTakeoff,
          ]) => {
            //enable/disable AF process when toggle or measure type changes
            return (
              isFittingGenerationEnabled &&
              measureTypeChanged?.measureType === ItemMeasureType.Length &&
              !isAssemblyItemTakeoff
            );
          }
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((enableAutomaticFittings) => {
        if (enableAutomaticFittings) {
          this.updateConnectorsOnAnnotationDrawn();
          this.updateConnectorsOnAnnotationUndo();
          this.automaticFittingsEnabled = true;
        } else {
          this.automaticFittingsEnabled = false;
          this.unsubscribeAutomaticFittings$.next();
        }
      });

    this.coreTakeoffFacade.takeoffQuantityCleared$
      .pipe(
        withLatestFrom(
          this.stateService.featureDevAutomaticFittingsPreview$,
          this.automaticFittingsToggleFacade.isFittingGenerationEnabled$
        ),
        filter(
          ([_, featureDevAutomaticFittingsPreview, isFittingGenerationEnabled]) =>
            featureDevAutomaticFittingsPreview && !!isFittingGenerationEnabled && this.automaticFittingsEnabled
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => this.automaticFittingsFacade.clearSolutionsFromState());

    this.stateService.isPrimaryDrawingDetached$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isPrimaryDrawingDetached) => {
        this.setCanvasVisibility(!isPrimaryDrawingDetached);
      });

    this.stateService.isPrimaryDrawingDetachable$.pipe(take(1)).subscribe((isPrimaryDrawingDetachable) => {
      this.isPrimaryDrawingDetachable = isPrimaryDrawingDetachable;
    });
  }

  private setCanvasVisibility(isCanvasVisible: boolean) {
    if (this.splitArea && this.splitComponent) {
      this.isCanvasVisible = isCanvasVisible;
    }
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
      this.estimateLineItemId = takeoff.id;
      this.setTakeoffTool(takeoff.id, takeoff.measureType, takeoff.description);

      if (this.isAutomaticFittings) {
        //set the measureType on measureTypeChanged$ subject used for AF code
        this.measureTypeChanged$.next({ measureType: takeoff.measureType });
      }
    });
  }

  private resetOnTakeoffFinished() {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.openAndEnableBottomPanel();
      this.canvasManager.cancelRun(true);

      if (this.automaticFittingsEnabled && this.isAutomaticFittings) {
        this.unsubscribeAutomaticFittings$.next();
        this.automaticFittingsFacade.clearSolutionsFromState();
      }
    });
  }

  private resetRunOnTakeoffMeasureChanged() {
    this.coreTakeoffFacade.measureTypeChanged$
      .pipe(withLatestFrom(this.coreTakeoffFacade.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([action, takeoff]) => {
        this.setTakeoffTool(takeoff.id, action.measureType, takeoff.description);
      });
  }

  private resetRunOnTakeoffQuantityCleared() {
    // Reset the current run when takeoff quantity is cleared
    this.coreTakeoffFacade.takeoffQuantityCleared$
      .pipe(withLatestFrom(this.coreTakeoffFacade.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([_, takeoff]) => {
        this.setTakeoffTool(takeoff.id, takeoff.measureType, takeoff.description);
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

  updateLineItemAnnotationGroup({ annotationGroup, countedCount, countedLength, idsToDelete }) {
    if (this.isAutomaticFittings && idsToDelete && idsToDelete.length > 0) {
      const annotationDetails = {
        annotationGroup: annotationGroup,
        countedCount: countedCount,
        countedLength: countedLength,
      };

      this.graphicalTakeoffFacade.deleteLineItemsByAnnotations(idsToDelete, annotationDetails);
    } else {
      this.graphicalTakeoffFacade.updateLineItemAnnotationGroup(annotationGroup, countedCount, countedLength);
    }
  }

  deleteTakeoff(estimateLineItemId, estimateLineItemDescription) {
    if (this.isAutomaticFittings) {
      const annotationGroup = this.annotationGroups?.find((annotationGroup) => {
        return annotationGroup.estimateLineItemId === estimateLineItemId;
      }) as AnnotationGroup<TakeoffAnnotation>;

      //call deleteLineItemsByAnnotationGroup method only if the selected item is a main item (not a sub item)
      if (annotationGroup != null) {
        const annotationsList = annotationGroup?.annotations;

        //get all the takeoff ids from an annotation, including fittings and line item ids
        const takeoffIdsToDelete = [...new Set(annotationsList?.map((annotation) => annotation.takeoffId))];

        this.graphicalTakeoffFacade.deleteLineItemsByAnnotationGroup(takeoffIdsToDelete, estimateLineItemId);
      } else if (estimateLineItemId) {
        this.graphicalTakeoffFacade.deleteTakeoff(estimateLineItemId, estimateLineItemDescription);
      }
    } else {
      if (estimateLineItemId) {
        this.graphicalTakeoffFacade.deleteTakeoff(estimateLineItemId, estimateLineItemDescription);
      }
    }
  }

  onRemoveRowFromAuditTrail(estimateLineItem) {
    this.deleteTakeoff(estimateLineItem.id, estimateLineItem.itemDescription);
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

  // Happens when a drawing is changed from within the main graphical takeoff component.
  /* TODO: This function needs revisiting; should we listen to active drawing change separately? I don't think we need to listen to this output */
  onHandleOnCanvasDrawingChanged({ drawingId, isScaleSet, isDigitalDrawing, drawingName }) {
    if (this.activeDrawing.id === drawingId && this.isScaleSet === isScaleSet) {
      return;
    }

    this.isScaleSet = isScaleSet;
    this.closeAndDisableBottomPanel();

    if (isScaleSet || !isDigitalDrawing) {
      if (this.activeBottomPanel !== TakeoffBottomPanelType.AuditTrail) {
        this.onTakeOffToolbarAuditTrail();
        this.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
        this.activeToolbarItem = ToolbarOptions.AuditTrail;
      }
      this.openAndEnableBottomPanel();
    }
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
      this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplier);
    }
  }

  onLinkChange(linkSnackBarDetails: {
    isOpen: boolean;
    lineItem: EstimateLineItem;
    isAnnotationDetailsPanelVisible: boolean;
  }) {
    this.selectedLineItemId = linkSnackBarDetails.lineItem.id;
    this.itemDescription = linkSnackBarDetails.lineItem.itemDescription;

    if (linkSnackBarDetails.isOpen) {
      const lineItemType = this.getLineItemType(linkSnackBarDetails.lineItem);
      const takeoffTool =
        lineItemType === AnnotationGroupType.lengthTakeoff
          ? this.toolsProvider.lengthTakeoffAnnotation
          : this.toolsProvider.manualCountTakeoffAnnotation;

      if (this.isCanvasVisible) {
        this.activeCanvasService.setNextTakeoff({
          takeoffId: this.selectedLineItemId,
          command: takeoffTool,
          isLinkToEstimatingStep: true,
          canDraw: false,
        });

        const selectedAnnotationGroup = this.selectedAnnotationGroup;

        if (
          selectedAnnotationGroup != null &&
          this.annotationObjectInfo.canGroupBeLinkedWithEstimating(selectedAnnotationGroup, lineItemType)
        ) {
          // Keep the annotation selected if is not linked and has the right type
          this.canvasManager.selectObjectsByGroupId(selectedAnnotationGroup.id, false);
        }
      } else if (this.isPrimaryDrawingDetachable) {
        this.graphicalTakeoffFacade.showDrawingSnackbarInSplitWindow(
          this.selectedLineItemId,
          this.itemDescription,
          lineItemType
        );
      }
    } else {
      this.activeCanvasService.clearNextTakeoff();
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

  private getLineItemType(lineItem: EstimateLineItem) {
    if (
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.Count) ||
      lineItem.measureType === ItemMeasureType.Count
    ) {
      return AnnotationGroupType.manualCountTakeoff;
    } else if (
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.Length) ||
      (lineItem.isAssembly && lineItem.assemblyType === AssemblyType.LengthAndCount) ||
      lineItem.measureType === ItemMeasureType.Length
    ) {
      return AnnotationGroupType.lengthTakeoff;
    }
  }

  private setDetailWhenIsLinkToEstimateStep() {
    this.activeCanvasService.nextTakeoff$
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

  private updateConnectorsOnAnnotationDrawn() {
    //drawing a line segment
    this.stateService.currentAnnotation$
      .pipe(
        pairwise(),
        filter(
          ([prev, curr]) =>
            curr != null && curr.annotations.length > 2 && (prev?.annotations?.length || -1) < curr.annotations.length
        ),
        takeUntil(this.unsubscribeAutomaticFittings$)
      )
      .subscribe(([_, currentAnnotation]) => {
        const length = currentAnnotation.annotations.length;
        const connector = currentAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
        const line = currentAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

        if (connector.counted && line.counted) {
          this.automaticFittingsFacade.addConnector(connector, line, {
            id: currentAnnotation.id,
            description: currentAnnotation.description,
          });
        }
      });
  }

  private updateConnectorsOnAnnotationUndo() {
    //undo of a line segment
    this.stateService.currentAnnotation$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => curr != null && (prev?.annotations?.length || -1) > (curr?.annotations?.length || -1)),
        takeUntil(this.unsubscribeAutomaticFittings$)
      )
      .subscribe(([previousAnnotation, _]) => {
        const length = previousAnnotation.annotations.length;
        const connector = previousAnnotation.annotations[length - 1] as LengthTakeoffCircleAnnotation;
        const line = previousAnnotation.annotations[length - 2] as LengthTakeoffLineAnnotation;

        if (connector?.counted && line?.counted) {
          this.automaticFittingsFacade.removeLastConnector();
        }
      });
  }

  ngOnDestroy(): void {
    this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
    this.unsubscribe$.next();
  }
}
