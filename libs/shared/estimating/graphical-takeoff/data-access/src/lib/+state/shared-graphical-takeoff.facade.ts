import { computed, effect, Injectable, signal, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  CountTakeoffAnnotation,
  Measurement,
  TakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  CancelRunData,
  TakeoffInProgress,
  WorkspaceToCreate,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  CanvasTooltipInfo,
  DrawingViewport,
  ISO_IMPERIAL_SCALE_ID,
  ISO_METRIC_SCALE_ID,
  LeftNavigationContext,
  LeftNavigationType,
  MODES,
  MultiPageRunInfo,
  PendingCalibrationScale,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { filter, firstValueFrom, map, race, Subject, take, takeUntil, withLatestFrom } from 'rxjs';
import { FeatureFlags } from '../../../../graphical-takeoff-flags';
import { StateService } from '../application-services/state.service';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffFacade {
  private readonly selectedSubJob = toSignal(this.estimatesApi.selectedSubJob$);
  private readonly selectedEstimate = toSignal(this.estimatesApi.selectedEstimate$);

  constructor(
    private readonly actions$: Actions,
    private readonly annotationQuantityProcessor: AnnotationQuantityProcessor,
    private readonly annotationsApi: AnnotationsApi,
    private readonly annotationSerializer: AnnotationSerializer,
    private readonly annotationsFacade: AnnotationsFacade, // TODO: api
    private readonly annotationsService: AnnotationsService, // TODO: api
    private readonly estimatesApi: EstimatesApi,
    private readonly featureFlagsApi: FeatureFlagsApi,
    private readonly stateService: StateService,
    private readonly store: Store
  ) {
    this.trackMeasurements();
  }

  readonly adderOrElevationValue = computed(() => {
    const adderOrElevationMode = this.stateService.canvasSettings().verticalLength;
    const currentAdderOrElevationValue = this.annotationsApi.currentAdderOrElevationValue();
    const settingsAdderValue = this.stateService.canvasSettings().adderValue;

    return currentAdderOrElevationValue || (adderOrElevationMode === verticalLength.adder ? settingsAdderValue : 0);
  });

  readonly isAdderEnabled = computed(
    () => this.verticalLengthEnabled() && this.stateService.canvasSettings().verticalLength === verticalLength.adder
  );

  readonly isElevationEnabled = computed(
    () => this.verticalLengthEnabled() && this.stateService.canvasSettings().verticalLength === verticalLength.elevation
  );

  annotationsLoaded$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.annotationsLoaded));
  cancelRunSuccess$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.cancelRunSuccess));
  openLayerSelector$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.openLayerSelector));
  openStyleSelector$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.openStyleSelector));
  calculateCanvasViewPort$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.calculateCanvasViewPort));

  getPendingCalibration$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getPendingCalibration));
  pendingCalibration = toSignal(this.getPendingCalibration$);

  takeoffEditingDisabled$ = this.store
    .select(SharedGraphicalTakeoffSelectors.getTakeoffEditingEnabled)
    .pipe(map((enabled) => !enabled));
  takeoffEditingDisabled = toSignal(this.takeoffEditingDisabled$);

  polarMode$ = this.store.select(SharedGraphicalTakeoffSelectors.getPolarMode);
  polarMode = toSignal(this.polarMode$);

  isInitializedCanvasManager$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsInitializedCanvasManager);
  isInitializedCanvasManager = toSignal(this.isInitializedCanvasManager$);

  isCanvasViewportSet$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsCanvasViewportSet);

  isCrossHairEnabled$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsCrossHairEnabled);
  isCrossHairEnabled = toSignal(this.isCrossHairEnabled$);

  pointText$ = this.store.select(SharedGraphicalTakeoffSelectors.getPointText);
  pointText = toSignal(this.pointText$);

  loadedAnnotations = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getLoadedAnnotations));

  areAnnotationsHidden$ = this.store.select(SharedGraphicalTakeoffSelectors.getAreAnnotationsHidden);
  areAnnotationsHidden = toSignal(this.areAnnotationsHidden$);

  mergeMode = toSignal(this.store.pipe(select(SharedGraphicalTakeoffSelectors.getMergeMode)));

  splitMode = toSignal(this.store.pipe(select(SharedGraphicalTakeoffSelectors.getSplitMode)));

  takeoffInProgress$ = this.store.select(SharedGraphicalTakeoffSelectors.getTakeoffInProgress);
  takeoffInProgress = toSignal(this.takeoffInProgress$);

  verticalLengthEnabled = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getVerticalLengthEnabled));

  multiPageRunInfo$ = this.store.select(SharedGraphicalTakeoffSelectors.getMultiPageRunInfo);
  multiPageRunInfo = toSignal(this.multiPageRunInfo$);

  isMultiPageRunInProgress$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsMultiPageRunInProgress);
  isMultiPageRunInProgress = toSignal(this.isMultiPageRunInProgress$);

  isInAppMeasurementSummaryEnabled$ = this.store.select(
    SharedGraphicalTakeoffSelectors.getIsInAppMeasurementSummaryEnabled
  );
  isInAppMeasurementSummaryEnabled = toSignal(this.isInAppMeasurementSummaryEnabled$);

  private readonly _selectedEstimateMeasurements = signal<Measurement[]>([]);
  readonly selectedEstimateMeasurements = this._selectedEstimateMeasurements.asReadonly();

  takeoffQtyOrLinkChanged$ = this.annotationsApi.annotationQtyOrLinkChanged$.pipe(
    withLatestFrom(this.annotationsApi.annotationGroups$),
    map(([annotationQtyOrLinkChanged, annotationGroups]) => {
      const newMultiPageId = this.multiPageRunInfo()?.isNew ? this.multiPageRunInfo()?.multiPageId : null;

      const takeoffIds = annotationGroups
        .filter(
          (group) =>
            annotationQtyOrLinkChanged.changedAnnotationGroupIds.includes(group.id) &&
            group.estimateLineItemId &&
            (!group.multiPageId || group.multiPageId !== newMultiPageId)
        )
        .map((group) => group.estimateLineItemId);

      return { takeoffIds };
    })
  );

  isMigratingCompanyStylesInProgress$ = this.store.pipe(
    select(SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress)
  );

  showAddImageNoProjectPopup$ = this.store.select(SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup);

  canvasMode = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getCanvasMode));

  loadedDrawing$ = this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawing);
  loadedDrawing = toSignal(this.loadedDrawing$);
  loadedDrawingId$ = this.loadedDrawing$.pipe(map((drawing) => drawing?.id));
  loadedDrawingId = toSignal(this.loadedDrawingId$);
  loadedDrawingName = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawingName));
  loadedDrawingScale = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawingScale));
  loadedDrawingScaleMultiplier = toSignal(
    this.store.select(SharedGraphicalTakeoffSelectors.getLoadedDrawingScaleMultiplier)
  );

  dpi = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getDpi));
  isIsometric = computed(() => {
    const scaleId = this.loadedDrawingScale()?.id;
    const isIsometric = [ISO_IMPERIAL_SCALE_ID, ISO_METRIC_SCALE_ID].includes(scaleId);

    return isIsometric;
  });

  canvasTool$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getCanvasTool));
  canvasTool = toSignal(this.canvasTool$);

  isDigitalDrawingLoaded$ = this.loadedDrawing$.pipe(map((drawing) => Boolean(drawing?.isDigitalDrawing)));

  readonly workspaceToCreate = signal<WorkspaceToCreate>(undefined);

  readonly canvasTooltip = signal<CanvasTooltipInfo>(null);

  readonly leftNavigationContext = signal<LeftNavigationContext>({ type: LeftNavigationType.None });

  toggleAddImageNoProjectPopup(showAddImageNoProjectPopup: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup(showAddImageNoProjectPopup));
  }

  selectAnnotationsByTakeoffIds(takeoffIds: string[], isExternal: boolean = false) {
    this.store.dispatch(SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds, isExternal }));
  }

  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false) {
    this.store.dispatch(SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds, isExternal }));
  }

  drawSearchResults(resultsToDraw: ResultsToDraw) {
    this.store.dispatch(SharedGraphicalTakeoffActions.drawSearchResults({ resultsToDraw }));
  }

  getExistingCounts(countableAnnotations: CountTakeoffAnnotation[]): Promise<Count[]> {
    // this is a workaround to get a result from CanvasManager, which is where we currently have the logic to
    // transform canvas coords to pattern coords
    const resultPromise = firstValueFrom(
      this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.successfullyCalculatedExistingCounts))
    );
    this.store.dispatch(SharedGraphicalTakeoffActions.getExistingCounts({ countableAnnotations }));
    return resultPromise.then((result) => result.counts);
  }

  copy() {
    this.store.dispatch(SharedGraphicalTakeoffActions.copy());
  }

  paste() {
    this.store.dispatch(SharedGraphicalTakeoffActions.paste());
  }

  undoInRun() {
    this.store.dispatch(SharedGraphicalTakeoffActions.undoInRun());
  }

  cancelRun(isExternal: boolean) {
    this.changeCanvasMode(MODES.select); // set select mode to ensure tool handlers' cancelRun is executed
    this.store.dispatch(SharedGraphicalTakeoffActions.cancelRun({ isExternal }));
  }

  cancelRunSuccess(data: CancelRunData) {
    this.clearTakeoffInProgress();
    const runInfo = this.multiPageRunInfo();

    this.store.dispatch(SharedGraphicalTakeoffActions.cancelRunSuccess(data));

    if (runInfo?.isNew) {
      this.annotationsApi.deleteAnnotationGroupById(runInfo.groupId);
    }
    this.clearMultiPageRunInfo();
    this.annotationsApi.resetCurrentAnnotationGroup();
  }

  clearSelectedAnnotations() {
    this.annotationsApi.clearSelectedAnnotations();
  }

  setSelectedAnnotations(annotationIds: string[], isExternal: boolean = false) {
    this.annotationsApi.setSelectedAnnotations(annotationIds, isExternal);
  }

  /**
   * Sets the given canvas tool, or if the same tool is already set it resets it.
   */
  toggleCanvasTool(canvasTool: CanvasTool) {
    const existingTool = this.canvasTool();
    if (existingTool && existingTool.name === canvasTool.name) {
      this.cancelRun(false);
    } else {
      this.setCanvasTool(canvasTool, false);
    }
  }

  setCanvasTool(canvasTool: CanvasTool, isExternal: boolean) {
    const existingTool = this.canvasTool();
    if (existingTool && existingTool.name !== canvasTool.name) {
      this.cancelRun(isExternal);
    }

    this.store.dispatch(SharedGraphicalTakeoffActions.setCanvasTool({ canvasTool }));
  }

  resetActiveTool() {
    this.store.dispatch(SharedGraphicalTakeoffActions.resetCanvasTool());
  }

  toggleLeftNavigation(leftNavigationContext: LeftNavigationContext) {
    if (this.leftNavigationContext().type === leftNavigationContext.type) {
      this.leftNavigationContext.set({ type: LeftNavigationType.None });
    } else {
      this.leftNavigationContext.set(leftNavigationContext);
    }
  }

  startTakeoff(takeoff: TakeoffInProgress) {
    // TODO: startTakeoff is currently also used to clear the run (cancel then set the tool again). When we'll
    // have a dedicated clearRun method, clients should use that instead and here we can just call setCanvasTool
    // directly (which would not reset the run if it's the same tool)
    this.cancelRun(true);

    // queueing a microtask so that cancel run finishes and resets the tool if needed before setting the next one
    queueMicrotask(() => {
      if (!takeoff.isLinkToEstimatingStep) {
        this.store.dispatch(
          SharedGraphicalTakeoffActions.setCanvasTool({ canvasTool: { name: takeoff.annotationGroupType } })
        );
      }

      this.store.dispatch(SharedGraphicalTakeoffActions.setTakeoffInProgress({ takeoffInProgress: takeoff }));
    });
  }

  clearTakeoffInProgress(): void {
    this.store.dispatch(SharedGraphicalTakeoffActions.clearTakeoffInProgress());
  }

  async activateAddToRunTool() {
    const selectedAnnotationGroups = await firstValueFrom(this.annotationsApi.selectedAnnotationGroups$);
    const currentAnnotation = await firstValueFrom(this.annotationsApi.currentAnnotation$);
    const isLinkToEstimatingStep = Boolean(this.takeoffInProgress()?.isLinkToEstimatingStep);

    if (selectedAnnotationGroups.length !== 1 || currentAnnotation || isLinkToEstimatingStep) {
      return;
    }

    const group = selectedAnnotationGroups[0];
    const annotation = group.annotations[0];
    const supportAddToRun = AnnotationObjectInfo.supportAddToRun(annotation);

    if (!supportAddToRun) {
      return;
    }

    if (annotation.groupType === AnnotationGroupType.lengthTakeoff) {
      const branchLengthTakeoffEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
        FeatureFlags.TruEst_LC_BranchLengthTakeoff
      );
      this.setCanvasTool(
        {
          name: AnnotationGroupType.lengthTakeoff,
          addToGroupId: group.id,
          additionStartId: branchLengthTakeoffEnabled() ? annotation.id : undefined,
        },
        false
      );
    } else if (annotation.groupType === AnnotationGroupType.manualCountTakeoff) {
      this.setCanvasTool(
        {
          name: AnnotationGroupType.manualCountTakeoff,
          addToGroupId: group.id,
        },
        false
      );
    } else if (annotation.groupType === AnnotationGroupType.autoCountTakeoff) {
      this.setCanvasTool(
        {
          name: AnnotationGroupType.autoCountTakeoff,
          addToGroupId: group.id,
        },
        false
      );
    }
  }

  changeCanvasMode(mode: MODES) {
    this.store.dispatch(SharedGraphicalTakeoffActions.changeCanvasMode({ mode }));
  }

  zoomCanvasWithStep(step: number) {
    this.store.dispatch(SharedGraphicalTakeoffActions.zoomCanvasWithStep({ step }));
  }

  zoomCanvasToActualSize() {
    this.store.dispatch(SharedGraphicalTakeoffActions.zoomCanvasToActualSize());
  }

  zoomCanvasToFitViewport() {
    this.store.dispatch(SharedGraphicalTakeoffActions.zoomCanvasToFitViewport());
  }

  setMultiPageRunInfo(multiPageRunInfo: MultiPageRunInfo) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setMultiPageRunInfo({ multiPageRunInfo }));
  }

  clearMultiPageRunInfo() {
    this.store.dispatch(SharedGraphicalTakeoffActions.clearMultiPageRunInfo());
  }

  setPendingCalibrationScale(pendingCalibrationScale: PendingCalibrationScale) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setPendingCalibrationScale({ pendingCalibrationScale }));
  }

  enableTakeoffEditing() {
    this.store.dispatch(SharedGraphicalTakeoffActions.enableTakeoffEditing());
  }

  disableTakeoffEditing() {
    this.store.dispatch(SharedGraphicalTakeoffActions.disableTakeoffEditing());
  }

  setPolarMode(isActive: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setPolarMode({ isActive }));
  }

  toggleIsInitializedCanvasManager(initialize: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsInitializedCanvasManager({ initialize }));
  }

  toggleIsCanvasViewportSet(isSet: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsCanvasViewportSet({ isSet }));
  }

  toggleIsCrossHairEnabled(isEnabled: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsCrossHairEnabled({ isEnabled }));
  }

  setPointText(isActive: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setPointText({ isActive }));
  }

  toggleAnnotations() {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleAnnotations());
  }

  openLayerSelector() {
    this.store.dispatch(SharedGraphicalTakeoffActions.openLayerSelector());
  }

  openStyleSelector() {
    this.store.dispatch(SharedGraphicalTakeoffActions.openStyleSelector());
  }

  setMergeMode(isMerged: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setMergeMode({ isMerged }));
  }

  setSplitMode(isSplit: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setSplitMode({ isSplit }));
  }

  uncountAnnotation() {
    this.store.dispatch(SharedGraphicalTakeoffActions.uncountAnnotation());
  }

  disconnect() {
    this.store.dispatch(SharedGraphicalTakeoffActions.disconnect());
  }

  togglePolarOverride() {
    this.store.dispatch(SharedGraphicalTakeoffActions.togglePolarOverride());
  }

  toggleAddersAndElevations() {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleAddersAndElevations());
  }

  setLoadedDrawing(drawing: Drawing) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setLoadedDrawing({ drawing }));
  }

  annotationsLoaded(annotations: UngroupedAnnotation[]) {
    this.store.dispatch(SharedGraphicalTakeoffActions.annotationsLoaded({ annotations }));
  }

  setDpi(dpi: number) {
    this.store.dispatch(SharedGraphicalTakeoffActions.setDpi({ dpi }));
  }

  toggleLegend() {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleLegend());
  }

  renameCurrentDrawing() {
    this.store.dispatch(SharedGraphicalTakeoffActions.renameCurrentDrawing());
  }

  setWorkspaceToCreate(data: WorkspaceToCreate) {
    this.workspaceToCreate.set(data);
  }

  resetWorkspaceToCreate() {
    this.workspaceToCreate.set(undefined);
  }

  private waitDrawingLoadedForAnnotationsRequested = new Subject<void>();

  async waitDrawingLoadedForAnnotations(annotations: UngroupedAnnotation[]) {
    this.waitDrawingLoadedForAnnotationsRequested.next();
    if (annotations.length < 1) {
      // no particular drawing needed, the loaded one is ok
      return true;
    }

    const drawingId = annotations[0].drawingId;

    const loadedDrawingId = await firstValueFrom(
      race(
        this.loadedDrawingId$.pipe(filter((loadedId) => loadedId === drawingId)),
        this.waitDrawingLoadedForAnnotationsRequested
      )
    );

    if (!loadedDrawingId) {
      // another annotations load was requested, forget this
      return false;
    }

    return true;
  }

  /**
   * Runs the given callback when CanvasManager is initialized (immediately if already initialized).
   */
  whenCanvasManagerIsInitialized(callback: () => void) {
    this.isInitializedCanvasManager$
      .pipe(
        filter((initialized) => initialized),
        take(1)
      )
      .subscribe(() => {
        callback();
      });
  }

  /**
   * Runs the given callback when viewport is set.
   */
  whenViewportIsSet(callback: () => void) {
    this.isCanvasViewportSet$
      .pipe(
        filter((set) => set),
        take(1)
      )
      .subscribe(() => {
        callback();
      });
  }

  calculateCanvasViewPort() {
    this.store.dispatch(SharedGraphicalTakeoffActions.calculateCanvasViewPort());
  }

  downloadActiveDrawing() {
    const annotationsInActiveDrawing = this.areAnnotationsHidden() ? undefined : this.loadedAnnotations();
    this.store.dispatch(
      SharedGraphicalTakeoffActions.downloadActiveDrawing({ annotations: annotationsInActiveDrawing })
    );
  }

  measurementSummary() {
    this.store.dispatch(SharedGraphicalTakeoffActions.measurementSummary());
  }

  toggleIsInAppMeasurementSummaryEnabled(isEnabled: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsInAppMeasurementSummaryEnabled({ isEnabled }));
  }

  setCurrentRunAnnotationGroup(serializedAnnotationObjects: SerializedAnnotationObject[]): void {
    if (!serializedAnnotationObjects || serializedAnnotationObjects.length === 0) {
      this.annotationsApi.resetCurrentAnnotationGroup();
      return;
    }

    const annotationGroup = this.annotationSerializer.getAnnotationObjectsAsAnnotationGroup(
      serializedAnnotationObjects,
      this.loadedDrawingId(),
      this.selectedEstimate()?.id,
      this.selectedSubJob()?.id
    );
    this.annotationsApi.setCurrentAnnotationGroup(annotationGroup);
  }

  setNextDrawingViewport(nextDrawingViewport: DrawingViewport) {
    this.store.dispatch(SharedGraphicalTakeoffActions.nextDrawingViewport({ nextDrawingViewport }));
  }

  displayCanvasTooltip(tooltipInfo: CanvasTooltipInfo) {
    this.canvasTooltip.set(tooltipInfo);
  }

  private readonly trackingMeasurements = signal(false);

  private trackMeasurements() {
    this.isInAppMeasurementSummaryEnabled$
      .pipe(
        filter((enabled) => enabled),
        take(1)
      )
      .subscribe(() => {
        // If the user interacted with the measurement summary at any point this session, we start tracking
        // measurements. Until then, we avoid making any requests to the server.
        this.trackingMeasurements.set(true);
      });

    // let untrackMeasurementsTimeout: ReturnType<typeof setTimeout> = undefined;
    // this.isInAppMeasurementSummaryEnabled$.pipe(takeUntilDestroyed()).subscribe((enabled) => {
    //   if (enabled) {
    //     // If the user interacted with the measurement summary at any point this session, we start tracking
    //     // measurements. Until then, we avoid making any requests to the server.
    //     this.trackingMeasurements.set(true);

    //     clearTimeout(untrackMeasurementsTimeout);
    //   } else {
    //     // If the user turned off the measurement summary, and does not reopen it again for a certain amount of time,
    //     // we stop tracking measurements.
    //     untrackMeasurementsTimeout = setTimeout(() => {
    //       this.trackingMeasurements.set(false);
    //       this._selectedEstimateMeasurements.set([]);
    //     }, 5000);
    //   }
    // });

    const getMeasurementsRequest$ = new Subject<void>();
    effect(
      () => {
        getMeasurementsRequest$.next(); // ensures any pending request is cancelled

        if (!this.trackingMeasurements()) {
          return;
        }

        this._selectedEstimateMeasurements.set([]);

        firstValueFrom(
          this.annotationsService
            .getMeasurementsByEstimateId(this.estimatesApi.selectedEstimateId())
            .pipe(takeUntil(getMeasurementsRequest$))
        )
          .then((measurements) => {
            this._selectedEstimateMeasurements.set(measurements);
          })
          .catch((err) => {
            console.debug(
              'Failed to get measurements (the request may have been cancelled because we got a new selected estimate).',
              err
            );
          });
      },
      { allowSignalWrites: true }
    );

    effect(
      () => {
        if (!this.trackingMeasurements()) {
          return;
        }

        const selectedDrawingMeasurements = this.annotationsFacade
          .annotationGroups()
          .filter((group): group is AnnotationGroup<TakeoffAnnotation> => {
            const groupType = group.annotations[0].groupType;
            return (
              groupType === AnnotationGroupType.manualCountTakeoff ||
              groupType === AnnotationGroupType.autoCountTakeoff ||
              groupType === AnnotationGroupType.lengthTakeoff ||
              groupType === AnnotationGroupType.areaTakeoff
            );
          })
          .map((takeoffGroup) => {
            const qty = this.annotationQuantityProcessor.getGroupQuantities(takeoffGroup);
            const measurement: Measurement = {
              id: takeoffGroup.multiPageId || takeoffGroup.id,
              drawingIds: [takeoffGroup.drawingId], // TODO: multi-page?
              layerId: takeoffGroup.annotations[0].layerId,
              annotationDescription: takeoffGroup.customDescription,
              itemDescription: takeoffGroup.description,
              area: qty.totalArea,
              length: qty.totalLength,
              count: qty.countedCount,
              groupType: takeoffGroup.annotations[0].groupType,
              isLinked: Boolean(takeoffGroup.estimateLineItemId),
              userName: takeoffGroup.user?.name,
            };
            return measurement;
          });

        const selectedDrawingId = selectedDrawingMeasurements[0]?.drawingIds[0]; // TODO: delete last annotation?
        if (!selectedDrawingId) {
          return;
        }

        this._selectedEstimateMeasurements.update((selectedEstimateMeasurements) =>
          selectedEstimateMeasurements
            .filter((m) => !m.drawingIds.includes(selectedDrawingId)) // TODO: replace multi-page?
            .concat(selectedDrawingMeasurements)
        );
      },
      { allowSignalWrites: true }
    );
  }
}
