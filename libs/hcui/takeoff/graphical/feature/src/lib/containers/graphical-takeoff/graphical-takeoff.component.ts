import { Component, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { AssemblyType, DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import {
  ActiveCanvasService,
  CanvasManager,
  NextTakeoff,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  DrawingCompareConfig,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCanvasSnackbarService, ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { GraphicalTakeoffFacade, StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import cloneDeep from 'lodash/cloneDeep';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import {
  distinctUntilChanged,
  filter,
  map,
  pairwise,
  skipWhile,
  switchMap,
  take,
  takeUntil,
  withLatestFrom,
} from 'rxjs/operators';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';
import { Router, NavigationStart } from '@angular/router';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { AutomaticFittingsFacade, AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';

@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss'],
})
export class GraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffBottomPanelComponent) takeoffBottomPanel: TakeoffBottomPanelComponent;
  @ViewChild(SplitComponent) splitComponent: SplitComponent;
  @ViewChildren(SplitAreaDirective) splitArea: QueryList<SplitAreaDirective>;

  activeBottomPanel: TakeoffBottomPanelType;
  activeDrawing: any = {}; //Needed here
  activeToolbarItem = undefined;
  currentAnnotation: AnnotationGroup;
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
  TRIMBLE_BLUE_COLOR = '#084A91'; // HON-8391 hard-coding this until we setup color picker

  annotationQuantity$ = this.stateService.currentLineItemQuantity$;
  isTakeoffPanelOpen$ = new BehaviorSubject(false);
  isBottomPanelOpen$ = new BehaviorSubject(false);
  isQuantityReadOnly = false;
  selectedEstimateLineItem: EstimateLineItem;
  drawingCompareConfig: DrawingCompareConfig;
  private takeoffAddItemPanelApi;
  private splitSizeStorageKey: string;
  isSpinnerVisible = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$ = this.isSpinnerVisible.asObservable();
  showHvacTakeoff$: Observable<boolean>;
  showAssembliesTakeoff$: Observable<boolean>;
  isAutomaticFittings: boolean;
  selectedItemIdFromAuditTrail$: BehaviorSubject<string> = new BehaviorSubject(undefined);
  annotationGroups: AnnotationGroup[];
  isAutoFittingsToggled: boolean;
  isAnnotationDetailsPanelOpen = true;
  isCanvasToolbarDisabled = false;
  estimateLineItem: EstimateLineItem;
  userId: string;
  username: string;
  featureDevBreadcrumbs: boolean;
  isNewTakeoffInProgress = false;
  unsubscribe$ = new Subject();
  isDeleteTakeoffSagaEnabled = false;
  selectedLineItemId: string;
  selectedAnnotationGroup: AnnotationGroup = null;
  unsubscribeAutomaticFittings$ = new Subject();
  automaticFittingsEnabled = false;
  //measure type used for AF code
  measureTypeChanged$ = new BehaviorSubject<{ measureType: ItemMeasureType }>(undefined);

  constructor(
    private stateService: StateService,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private navigationFacade: NavigationFacade,
    private toastService: ToastService,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private localStorageService: LocalStorageService,
    private drawingSnackbarService: DrawingCanvasSnackbarService,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private canvasManager: CanvasManager,
    private activeCanvasService: ActiveCanvasService,
    private toolsProvider: ToolsProvider,
    private annotationObjectInfo: AnnotationObjectInfo,
    private customItemTakeoffFacade: CustomItemsTakeoffFacade,
    private router: Router,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private automaticFittingsToggleFacade: AutomaticFittingsToggleFacade
  ) {
    stateService.selectedDrawing$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));

    this.setDetailWhenIsLinkToEstimateStep(activeCanvasService);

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
      this.stateService.featureDevRefactorTakeoff$,
      this.stateService.featureDevRefactorAssemblyTakeoff$,
      this.stateService.featureDevRefactorCustomTakeoff$,
    ])
      .pipe(
        take(1),
        filter(
          ([featureRefactorTakeoff, featureRefactorAssemblyTakeoff, featureDevRefactorCustomTakeoff]) =>
            !!featureRefactorTakeoff || !!featureRefactorAssemblyTakeoff || !!featureDevRefactorCustomTakeoff
        )
      )
      .subscribe(() => {
        // Takeoff / Annotations orchestration streams. Alternatively these could be handled via graphical orchestration effects rather than here within the container
        this.createRunOnTakeoffStarted();
        this.resetRunOnTakeoffMeasureChanged();
        this.resetRunOnTakeoffQuantityCleared();
        this.resetOnTakeoffFinished();
        this.updateTakeoffCountOnAnnotationDrawn();
        this.updateTakeoffLengthOnAnnotationDrawn();
      });

    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `graphical-takeoff-slider-user-state-${userId}`)
      )
      .subscribe((storageKey) => (this.splitSizeStorageKey = storageKey));

    this.getLatestSplitSize();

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

    this.stateService.currentAnnotation$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((currentAnnotation) => (this.currentAnnotation = currentAnnotation));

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

    this.stateService.featureAutomaticFittings$.pipe(take(1)).subscribe((featureAutomaticFittings) => {
      this.isAutomaticFittings = featureAutomaticFittings;
    });

    this.stateService.annotationGroups$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
    });

    this.setupSaveAnnotations();

    this.stateService.isAutoFittingsToggled$.pipe(takeUntil(this.unsubscribe$)).subscribe((isAutoFittingsToggled) => {
      this.isAutoFittingsToggled = isAutoFittingsToggled;
    });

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

    this.stateService.featureDevBreadcrumbs$
      .pipe(take(1))
      .subscribe((featureDevBreadcrumbs) => (this.featureDevBreadcrumbs = featureDevBreadcrumbs));

    this.stateService.isDeleteTakeoffSagaEnabled$
      .pipe(take(1))
      .subscribe((result) => (this.isDeleteTakeoffSagaEnabled = result));

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.userId$])
      .pipe(take(1))
      .subscribe(([selectedEstimateId, userId]) => {
        this.userId = userId;
        this.stateService.createTakeoffHubConnection(selectedEstimateId, userId);
      });

    combineLatest([
      this.stateService.featureLinkUnlinkAnnotation$,
      this.stateService.isLinkedSuccessfully$,
      this.stateService.linkErrorInformation$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(
          ([featureLinkUnlinkAnnotation, isLinkedSuccessfully, linkErrorInformation]) =>
            featureLinkUnlinkAnnotation && (isLinkedSuccessfully || linkErrorInformation != null)
        )
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
      });

    this.stateService.selectedAnnotationGroup$
      ?.pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedAnnotationGroup) => {
        this.selectedAnnotationGroup = selectedAnnotationGroup;
      });

    combineLatest([
      this.stateService.isDeleteTakeoffSagaEnabled$,
      this.stateService.isDeleteTakeoffSuccessfully$,
      this.stateService.deleteErrorInformation$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(
          ([isDeleteTakeoffSagaEnabled, isDeleteTakeoffSuccessfully, deleteErrorInformation]) =>
            isDeleteTakeoffSagaEnabled && (isDeleteTakeoffSuccessfully || deleteErrorInformation?.errorMessage != null)
        )
      )
      .subscribe(() => {
        this.onToggleSpinner(false);
      });

    this.stateService.isAutoRenameSnapshotPanelOpen$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isAutoRenameSnapshotPanelOpen) => {
        this.setupAutoRenamePanel(isAutoRenameSnapshotPanelOpen);
      });

    this.coreTakeoffFacade.measureTypeChanged$.pipe(takeUntil(this.unsubscribe$)).subscribe(this.measureTypeChanged$);

    combineLatest([
      this.stateService.featureDevAutomaticFittingsPreview$,
      this.automaticFittingsToggleFacade.isFittingGenerationEnabled$,
      this.measureTypeChanged$,
    ])
      .pipe(
        filter(
          ([featureDevAutomaticFittingsPreview, isFittingGenerationEnabled, measureTypeChanged]) =>
            featureDevAutomaticFittingsPreview && isFittingGenerationEnabled != null
        ),
        map(([featureDevAutomaticFittingsPreview, isFittingGenerationEnabled, measureTypeChanged]) => {
          //enable/disable AF process when toggle or measure type changes
          return isFittingGenerationEnabled && measureTypeChanged?.measureType === ItemMeasureType.Length;
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((enableAutomaticFittings) => {
        if (enableAutomaticFittings) {
          this.automaticFittingsFacade.clearSolutionsFromState();
          this.updateConnectorsOnAnnotationDrawn();
          this.updateConnectorsOnAnnotationUndo();
          this.automaticFittingsEnabled = true;
        } else {
          this.automaticFittingsEnabled = false;
          this.unsubscribeAutomaticFittings$.next();
        }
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
        this.stateService.cancelCurrentTakeoff();
        this.openBottomPanel();
      });
  }

  private setupAutoRenamePanel(isAutoRenameSnapshotPanelOpen: boolean) {
    if (isAutoRenameSnapshotPanelOpen) {
      this.isBottomPanelOpen$.next(true);
      this.closeBottomPanel();
    } else {
      this.isBottomPanelOpen$.next(false);
      this.openBottomPanel();
    }
  }

  private createRunOnTakeoffStarted() {
    this.coreTakeoffFacade.takeoffStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoff) => {
      //Temporary flag while operating 2 takeoff panels, can be removed when takeoff refactor is complete
      this.isNewTakeoffInProgress = true;
      this.closeBottomPanel();
      this.stateService.resetCurrentTakeoff();
      this.estimateLineItemId = takeoff.id;
      this.createAnnotationGroup(takeoff.id, takeoff.measureType, takeoff.description);

      if (this.isAutomaticFittings) {
        //set the measureType on measureTypeChanged$ subject used for AF code
        this.measureTypeChanged$.next({ measureType: takeoff.measureType });
      }
    });
  }

  private resetOnTakeoffFinished() {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isNewTakeoffInProgress = false;
      this.openBottomPanel();
      this.stateService.cancelCurrentTakeoff();

      if (this.automaticFittingsEnabled && this.isAutomaticFittings) {
        this.unsubscribeAutomaticFittings$.next();
      }
    });
  }

  private resetRunOnTakeoffMeasureChanged() {
    this.coreTakeoffFacade.measureTypeChanged$
      .pipe(withLatestFrom(this.coreTakeoffFacade.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([action, takeoff]) => {
        this.stateService.resetCurrentTakeoff();
        setTimeout(() => {
          this.createAnnotationGroup(takeoff.id, action.measureType, takeoff.description);
        });
      });
  }

  private resetRunOnTakeoffQuantityCleared() {
    // Reset the current run when takeoff quantity is cleared
    this.coreTakeoffFacade.takeoffQuantityCleared$
      .pipe(withLatestFrom(this.coreTakeoffFacade.activeTakeoff$), takeUntil(this.unsubscribe$))
      .subscribe(([_, takeoff]) => {
        this.stateService.resetCurrentTakeoff();
        setTimeout(() => {
          this.createAnnotationGroup(takeoff.id, takeoff.measureType, takeoff.description);
        });
      });
  }

  private updateTakeoffCountOnAnnotationDrawn() {
    this.stateService.currentAnnotation$
      .pipe(
        distinctUntilChanged((prev, curr) => prev?.id === curr?.id),
        switchMap(() => {
          return this.stateService.currentAnnotationQuantities$.pipe(
            skipWhile((quantity: any) => !quantity || quantity.countedCount === 0) // start processing only once a count exists
          );
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantity: { countedCount }) => {
        this.coreTakeoffFacade.updateTakeoffCount(quantity.countedCount);
      });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    this.stateService.currentAnnotation$
      .pipe(
        distinctUntilChanged((prev, curr) => prev?.id === curr?.id),
        switchMap(() => {
          return this.stateService.currentAnnotationQuantities$.pipe(
            skipWhile((quantity: any) => !quantity || quantity.countedLength === 0) // start processing only once a length exists
          );
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantity: { countedLength }) => {
        this.coreTakeoffFacade.updateTakeoffLength(quantity.countedLength);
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
      this.closeBottomPanel();
    } else {
      this.openBottomPanel();
    }
  }

  //Takeoff toolbar related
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

  //Replacement of handleNoToolbarButtonsActive.
  //If I didn't put setTimeout when I move to custom item we can draw line/dot graphical. To avoid that added setTimeout
  //Previously it worked some way. Maybe in delay on takeoff toolbar now it's refactored(HON-10429) little bit.
  onActiveToolbarItemChange() {
    //Added to resolve HON-11987
    //On click custom item tab set selected item without open side panel
    //Even though moved from custom item to library selected item in state
    //To remove added below function to clear
    this.stateService.clearSelectedLineItem();
    setTimeout(() => {
      this.stateService.cancelCurrentTakeoff();
    });
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack:
        if (this.isNewTakeoffInProgress) {
          this.coreTakeoffFacade.commitTakeoff();
        } else {
          this.takeoffAddItemPanelApi.commit();
        }
        break;
      case CANVAS_CALLBACK_NAME.cancelRunCallBack:
        // Checking for if the user has:
        // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
        // B. pressed the cancel shortcut key during an active run
        // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
        const runCancelledWithContextMenuUndoCancel = e.data.isExternal === false;
        const inProgressRunCancelledWithEscapeKey = e.data.isExternal === undefined && !!e.data.groupId;
        if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
          if (this.isNewTakeoffInProgress) {
            this.coreTakeoffFacade.cancelTakeoff();
          } else {
            this.takeoffAddItemPanelApi?.closeTakeoffPanel();
          }
        }
        break;
    }
  }

  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }

  //Happens when a drawing is changed from within the drawings-canvas-base component.
  /* TODO: This function needs revisiting from the code and usage point of view */
  onHandleOnCanvasDrawingChanged({ drawingId, isScaleSet, isDigitalDrawing, drawingName }) {
    if (this.activeDrawing.id === drawingId && this.isScaleSet === isScaleSet) {
      return;
    }

    this.isScaleSet = isScaleSet;
    this.closeBottomPanel();

    if (isScaleSet || !isDigitalDrawing) {
      if (this.activeBottomPanel !== TakeoffBottomPanelType.AuditTrail) {
        this.onTakeOffToolbarAuditTrail();
        this.activeBottomPanel = TakeoffBottomPanelType.AuditTrail;
        this.activeToolbarItem = ToolbarOptions.AuditTrail;
      }
      this.isBottomPanelOpen = true;
      this.expandBottomPanel();
    }
  }

  onCanvasAnnotationsDeleted({ itemId, itemDescription, takeoffIdsToDelete, annotationGroupIdToDelete }) {
    if (this.isDeleteTakeoffSagaEnabled) {
      this.stateService.startDeleteTakeoff({
        estimateLineItemId: itemId,
        annotationGroupId: annotationGroupIdToDelete,
        estimateId: this.selectedEstimateId,
      });
      this.onToggleSpinner(true);
      return;
    }

    if (this.isAutomaticFittings) {
      this.graphicalTakeoffFacade.deleteLineItemsByAnnotationGroup(takeoffIdsToDelete, itemId);
    } else {
      this.deleteTakeoff(itemId, itemDescription || null);
    }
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

    if (linkSnackBarDetails.isOpen) {
      const lineItemType = this.getLineItemType(linkSnackBarDetails.lineItem);
      const takeoffTool =
        lineItemType === AnnotationGroupType.lengthTakeoff
          ? this.toolsProvider.lengthTakeoffAnnotation
          : this.toolsProvider.manualCountTakeoffAnnotation;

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
    });
  }

  onAnnotationLinkCancelled(): void {
    this.canvasManager.resetAllAnnotationsSelectionBehavior();
    this.drawingSnackbarService.toggleAnnotationLink(false);
    this.isAnnotationDetailsPanelOpen = true;
    this.isCanvasToolbarDisabled = false;

    this.openBottomPanel();
    this.isBottomPanelOpen$.next(false);
  }

  onTakeoffPanelOpenChange(isOpen) {
    if (!isOpen) {
      this.estimateLineItemId = undefined;
    }

    this.isTakeoffPanelOpen$.next(isOpen);
  }

  onReplacementSuccess() {
    this.customItemTakeoffFacade.loadCustomItems();
  }

  onTakeoffCommitted(eventArgs: TakeoffCommittedEventArgs) {
    if (eventArgs.shouldSaveAnnotation) {
      this.graphicalTakeoffFacade.saveAnnotations();
    }
    this.setQuantityFieldAsReadOnly(false);
  }

  // Can be dropped when featureDevRefactorTakeoff is removed
  onTakeoffCancelled() {
    this.stateService.cancelCurrentTakeoff();
    this.openBottomPanel();
    this.setQuantityFieldAsReadOnly(false);
  }

  onCancelCurrentTakeoff() {
    this.stateService.clearSelectedLineItem();
    this.onTakeoffCancelled();
  }

  onTakeoffPanelComponentReady(e: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffAddItemPanelApi = e.api;

    //Remove expression changed error running from local.
    //Need to revisit how we can avoid without setTimeout
    //Cause is child event changing parent variable
    setTimeout(() => {
      this.estimateLineItemId = e.estimateLineItem.id;
      this.selectedEstimateLineItem = e.estimateLineItem;
      this.closeBottomPanel();
    }, 0);

    this.createAnnotationGroup(
      e.estimateLineItem.id,
      e.estimateLineItem.measureType,
      e.estimateLineItem.itemDescription
    );

    if (e.estimateLineItem.isAssembly) {
      this.stateService.currentAnnotationQuantities$
        .pipe(
          takeUntil(this.isTakeoffPanelOpen$.pipe(filter((isOpen) => !isOpen))),
          filter((quantity) => quantity != null),
          takeUntil(this.unsubscribe$)
        )
        .subscribe((quantity) => {
          if (quantity.countedLength > 0 || quantity.countedCount > 0) {
            this.setQuantityFieldAsReadOnly(true);
          }
          if (quantity.countedLength === 0) {
            quantity.countedLength = undefined;
          }
          if (quantity.countedCount === 0) {
            quantity.countedCount = undefined;
          }
          this.stateService.updateSelectedAssemblyQuantities(quantity.countedLength, quantity.countedCount);
        });
    } else {
      this.annotationQuantity$
        .pipe(
          takeUntil(this.isTakeoffPanelOpen$.pipe(filter((isOpen) => !isOpen))),
          skipWhile((quantity) => !quantity)
        )
        .subscribe((quantity) => {
          if (this.takeoffAddItemPanelApi.setQuantity) {
            this.takeoffAddItemPanelApi.setQuantity(quantity);
          } else {
            this.stateService.updateSelectedLineItemQuantity(quantity);
          }
          if (quantity) {
            this.setQuantityFieldAsReadOnly(true);
          }
        });
    }
  }

  onTakeoffMeasureTypeChanged(e: TakeoffAddItemMeasureTypeEventArgs) {
    this.stateService.resetCurrentTakeoff();
    setTimeout(() => {
      this.createAnnotationGroup(e.estimateLineItem.id, e.measureType, e.estimateLineItem.itemDescription);
    });
  }

  onTakeoffQuantityCleared(e: TakeoffAddItemQuantityClearedEventArgs) {
    this.stateService.resetCurrentTakeoff();
    setTimeout(() => {
      this.createAnnotationGroup(
        e.estimateLineItem.id,
        e.estimateLineItem.measureType,
        e.estimateLineItem.itemDescription
      );
    });
    this.setQuantityFieldAsReadOnly(false);
  }

  setQuantityFieldAsReadOnly(state: boolean): void {
    this.isQuantityReadOnly = state;
  }

  openBottomPanel() {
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
      case TakeoffBottomPanelType.AuditTrail:
        this.activeToolbarItem = ToolbarOptions.AuditTrail;
        break;
    }
  }

  closeBottomPanel() {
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
      this.getLatestSplitSize();
      this.isSplitDisabled = false;
    }
  }

  private getLatestSplitSize() {
    const previousSplitSize = this.localStorageService.get<number>(this.splitSizeStorageKey);
    this.canvasSplitSize = previousSplitSize ? 100 - previousSplitSize : this.defaultCanvasSplit;
    this.bottomPanelSplitSize = previousSplitSize ? previousSplitSize : this.defaultBottomPanelSplit;
  }

  onDragEnd(e: { sizes: number[] }) {
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
  }

  private createAnnotationGroup(estimateLineItemId: string, measureType: ItemMeasureType, description: string) {
    if (this.activeDrawing.isDigitalDrawing) {
      this.stateService.createAnnotationGroup({
        drawingId: this.activeDrawing.id,
        estimateId: this.selectedEstimateId,
        measureType,
        estimateLineItemId,
        description,
        user: {
          id: this.userId,
          name: this.username,
        },
      });
    }
  }

  get annotationGroupId() {
    if (this.currentAnnotation?.annotations?.length > 0) {
      return this.currentAnnotation.id;
    }

    return undefined;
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

  private setDetailWhenIsLinkToEstimateStep(activeCanvasService: ActiveCanvasService) {
    activeCanvasService.nextTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((nextTakeoff: NextTakeoff): void => {
      if (!nextTakeoff) {
        this.openBottomPanel();
      } else {
        this.closeBottomPanel();
      }

      this.isCanvasToolbarDisabled = !!nextTakeoff;
      this.isBottomPanelOpen$.next(!!nextTakeoff);
      this.isAnnotationDetailsPanelOpen = !nextTakeoff;
      this.drawingSnackbarService.toggleAnnotationLink(!!nextTakeoff);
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

        if (connector.counted && line.counted) {
          this.automaticFittingsFacade.removeLastConnector();
        }
      });
  }

  ngOnDestroy(): void {
    this.stateService.disconnectTakeoffHub(this.selectedEstimateId, this.userId);
    this.unsubscribe$.next();

    /*
        -- When you on mid of canvas changes and refresh page
        -- Current canvas change persist in the state because rehydrate
        -- To resolve that cancel annotation on destroy
    */
    this.stateService.clearSelectedLineItem();
    this.stateService.cancelCurrentTakeoff();
  }
}
