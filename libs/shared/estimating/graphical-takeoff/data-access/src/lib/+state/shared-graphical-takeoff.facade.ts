import { computed, Injectable, signal, Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  Annotation,
  AnnotationEndpoint,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationGroupWith,
  AnnotationType,
  CountTakeoffAnnotation,
  LengthTakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CancelRunData,
  TextSearchHighlight,
  TakeoffInProgress,
  WorkspaceToCreate,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  CanvasTooltipInfo,
  DrawingViewport,
  ISO_IMPERIAL_SCALE_ID,
  ISO_METRIC_SCALE_ID,
  LeftCanvasPanelContext,
  LeftCanvasPanelType,
  MODES,
  MultiPageRunInfo,
  PendingCalibrationScale,
  RightCanvasPanelData,
  SelectionInfo,
  SelectionRectangle,
  SelectionRectangleStatus,
  SelectTakeoffsRequest,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { filter, firstValueFrom, map, race, Subject, take, withLatestFrom } from 'rxjs';
import { AutoBranchingRoutesInfo } from '../..';
import { FeatureFlags } from '../../../../graphical-takeoff-flags';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffFacade {
  constructor(
    private readonly actions$: Actions,
    private readonly annotationsApi: AnnotationsApi,
    private readonly annotationObjectInfo: AnnotationObjectInfo,
    private readonly featureFlagsApi: FeatureFlagsApi,
    private readonly sharedUserCompanySettingsApi: SharedUserCompanySettingsApi,
    private readonly store: Store
  ) {}

  readonly adderOrElevationValue = computed(() => {
    const adderOrElevationMode = this.sharedUserCompanySettingsApi.canvasSettings().verticalLength;
    const currentAdderOrElevationValue = this.annotationsApi.currentAdderOrElevationValue();
    const settingsAdderValue = this.sharedUserCompanySettingsApi.canvasSettings().adderValue;

    return currentAdderOrElevationValue ?? (adderOrElevationMode === verticalLength.adder ? settingsAdderValue : 0);
  });

  readonly isAdderEnabled = computed(
    () =>
      this.verticalLengthEnabled() &&
      this.sharedUserCompanySettingsApi.canvasSettings().verticalLength === verticalLength.adder
  );

  readonly isElevationEnabled = computed(
    () =>
      this.verticalLengthEnabled() &&
      this.sharedUserCompanySettingsApi.canvasSettings().verticalLength === verticalLength.elevation
  );

  annotationGroupsLoaded$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.annotationGroupsLoaded));
  cancelRunSuccess$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.cancelRunSuccess));
  openLayerSelector$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.openLayerSelector));
  openStyleSelector$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.openStyleSelector));
  calculateCanvasViewPort$ = this.actions$.pipe(ofType(SharedGraphicalTakeoffActions.calculateCanvasViewPort));
  cancelAllSelectionRectangles$ = this.actions$.pipe(
    ofType(SharedGraphicalTakeoffActions.cancelAllSelectionRectangles)
  );

  getPendingCalibration$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getPendingCalibration));
  pendingCalibration = toSignal(this.getPendingCalibration$);

  takeoffEditingDisabled$ = this.store
    .select(SharedGraphicalTakeoffSelectors.getTakeoffEditingEnabled)
    .pipe(map((enabled) => !enabled));
  takeoffEditingDisabled = toSignal(this.takeoffEditingDisabled$);

  isInitializedCanvasManager$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsInitializedCanvasManager);
  isInitializedCanvasManager = toSignal(this.isInitializedCanvasManager$);

  isCanvasViewportSet$ = this.store.select(SharedGraphicalTakeoffSelectors.getIsCanvasViewportSet);

  pointText$ = this.store.select(SharedGraphicalTakeoffSelectors.getPointText);
  pointText = toSignal(this.pointText$);

  segmentLength$ = this.store.select(SharedGraphicalTakeoffSelectors.getSegmentLength);
  segmentLength = toSignal(this.segmentLength$);
  
  verticalLength$ = this.store.select(SharedGraphicalTakeoffSelectors.getVerticalLength);
  verticalLength = toSignal(this.verticalLength$);

  selectionRectangles$ = this.store.select(SharedGraphicalTakeoffSelectors.getSelectionRectangles);
  selectionRectangles = this.store.selectSignal(SharedGraphicalTakeoffSelectors.getSelectionRectangles);
  selectionRectangleInProgress$ = this.store.select(SharedGraphicalTakeoffSelectors.getSelectionRectangleInProgress);
  selectionRectangleInProgress = this.store.selectSignal(
    SharedGraphicalTakeoffSelectors.getSelectionRectangleInProgress
  );

  loadedAnnotationGroups = toSignal(this.store.select(SharedGraphicalTakeoffSelectors.getLoadedAnnotationGroups));

  endPoints: Signal<AnnotationEndpoint[]> = computed(() => {
    return this.loadedAnnotationGroups()
      .reduce((acc, group) => acc.concat(group.annotations), [] as Annotation[])
      .map((annotation) =>
        'endPoint' in annotation && annotation.endPoint ? { annotationId: annotation.id, ...annotation.endPoint } : null
      )
      .filter((ep) => ep !== null)
      .sort((a, b) => a.name.localeCompare(b.name));
  });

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

  takeoffQtyOrLinkChanged$ = this.annotationsApi.annotationQtyOrLinkChanged$.pipe(
    withLatestFrom(this.annotationsApi.annotationGroups$),
    map(([annotationQtyOrLinkChanged, annotationGroups]) => {
      const newMultiPageId = this.multiPageRunInfo()?.isNew ? this.multiPageRunInfo()?.multiPageId : null;

      const takeoffIds = annotationGroups
        .filter(
          (group): group is AnnotationGroupWith<'estimateLineItemId'> =>
            annotationQtyOrLinkChanged.changedAnnotationGroupIds.includes(group.id) &&
            'estimateLineItemId' in group &&
            group.estimateLineItemId &&
            (!('multiPageId' in group && group.multiPageId) || group.multiPageId !== newMultiPageId)
        )
        .map((group) => group.estimateLineItemId);

      return { takeoffIds };
    })
  );

  isMigratingCompanyStylesInProgress$ = this.store.pipe(
    select(SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress)
  );

  showAddImageNoProjectPopup$ = this.store.select(SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup);

  private readonly _canvasMode = signal(MODES.select);
  canvasMode = this._canvasMode.asReadonly();
  canvasMode$ = toObservable(this.canvasMode);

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

  isoInputRequested$ = this.actions$.pipe(
    ofType(SharedGraphicalTakeoffActions.requestIsoInput),
    map((action) => action.group)
  );

  canvasTool$ = this.store.pipe(select(SharedGraphicalTakeoffSelectors.getCanvasTool));
  canvasTool = toSignal(this.canvasTool$);

  isDigitalDrawingLoaded$ = this.loadedDrawing$.pipe(map((drawing) => Boolean(drawing?.isDigitalDrawing)));

  readonly workspaceToCreate = signal<WorkspaceToCreate>(undefined);

  readonly canvasTooltip = signal<CanvasTooltipInfo>(null);

  readonly canLinkToEstimating = computed(() => {
    if (!this.takeoffInProgress()?.isLinkToEstimatingStep) {
      return false;
    }

    const selectedAnnotationGroup = this.annotationsApi.selectedAnnotationGroups()[0];

    return this.annotationObjectInfo.canBeLinkedWithEstimating(
      selectedAnnotationGroup?.annotations[0],
      this.takeoffInProgress()?.annotationGroupType
    );
  });

  readonly selectionInfo = signal<SelectionInfo>(undefined);

  readonly leftCanvasPanelContext = signal<LeftCanvasPanelContext>({ type: LeftCanvasPanelType.None });
  readonly rightCanvasPanelData = signal<RightCanvasPanelData>(undefined);

  readonly showAddEndpointPopup = signal(false);

  readonly autoBranchingRoutesInfo = signal<AutoBranchingRoutesInfo>(undefined);

  readonly isSelectingEndpointOnDrawing = signal(false);
  readonly isCreatingEndpointOnDrawing = signal(false);
  readonly startPointsForConnection = signal<string[]>([]);

  readonly isSearchTextVisible = signal<boolean>(false);

  readonly textSearchHighlights = signal<TextSearchHighlight[]>([]);

  readonly activeTextHighlightIndex = signal<number>(-1);

  toggleAddImageNoProjectPopup(showAddImageNoProjectPopup: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup(showAddImageNoProjectPopup));
  }

  selectAnnotationsByTakeoffIds(selectTakeoffsRequest: SelectTakeoffsRequest) {
    this.store.dispatch(SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds(selectTakeoffsRequest));
  }

  selectAnnotationsByGroupIds(groupIds: string[], isExternal: boolean = false) {
    this.store.dispatch(SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds, isExternal }));
  }

  selectAnnotationsByMeasurementIdsOnDrawing(measurementIds: string[], drawingId: string, isExternal: boolean) {
    this.store.dispatch(
      SharedGraphicalTakeoffActions.selectAnnotationsByMeasurementIdsOnDrawing({
        measurementIds,
        drawingId,
        isExternal,
      })
    );
  }

  highlightAnnotationGroupOnHover(id: string) {
    this.store.dispatch(SharedGraphicalTakeoffActions.highlightAnnotationGroupOnHover({ id }));
  }

  clearAnnotationGroupHighlight() {
    this.store.dispatch(SharedGraphicalTakeoffActions.clearAnnotationGroupHighlight());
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

    if (runInfo) {
      this.annotationsApi.discardPendingAnnotationGroupsByMultiPageId(runInfo.multiPageId);
    }
    this.clearMultiPageRunInfo();
  }

  commit() {
    if (this.takeoffInProgress()?.isLinkToEstimatingStep) {
      this.linkToEstimating();
    } else {
      this.endRun();
    }
  }

  endRun() {
    this.store.dispatch(SharedGraphicalTakeoffActions.endRun());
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
    this.annotationsApi.resetCurrentAnnotationGroup();
  }

  toggleLeftCanvasPanel(leftCanvasPanelContext: LeftCanvasPanelContext) {
    if (this.leftCanvasPanelContext().type === leftCanvasPanelContext.type) {
      this.leftCanvasPanelContext.set({ type: LeftCanvasPanelType.None });
    } else {
      this.leftCanvasPanelContext.set(leftCanvasPanelContext);
    }
  }

  setRightCanvasPanel(rightCanvasPanelData: RightCanvasPanelData) {
    this.rightCanvasPanelData.update((existingNav) => {
      if (existingNav && existingNav.id !== rightCanvasPanelData.id) {
        existingNav.onClose();
      }

      return rightCanvasPanelData;
    });
  }

  closeRightCanvasPanel(idOfPanelToClose?: string) {
    this.rightCanvasPanelData.update((existingNav) => {
      if (!existingNav) {
        return undefined;
      }

      if (idOfPanelToClose && existingNav.id !== idOfPanelToClose) {
        return existingNav;
      }

      existingNav.onClose();
      return undefined;
    });
  }

  startTakeoff(takeoff: TakeoffInProgress) {
    this.closeSearchText();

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
    const selectedAnnotationGroups = this.annotationsApi.selectedAnnotationGroups();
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
    } else if (annotation.groupType === AnnotationGroupType.pathway) {
      let additionStartId = undefined;
      const selectedAnnotationIds = this.annotationsApi.selectedAnnotationIds();

      if (selectedAnnotationIds.length > 0) {
        const selectedAnnotation = this.annotationsApi
          .selectedAnnotationGroups()[0]
          .annotations.find((ann) => ann.type === AnnotationType.circle && selectedAnnotationIds.includes(ann.id));

        additionStartId = selectedAnnotation?.id;
      }

      this.setCanvasTool(
        {
          name: AnnotationGroupType.pathway,
          addToGroupId: group.id,
          additionStartId: additionStartId,
        },
        false
      );
    }
  }

  saveSelectionRectangle(selectionRectangle: SelectionRectangle) {
    this.store.dispatch(
      SharedGraphicalTakeoffActions.saveSelectionRectangle({
        rectangleToSave: selectionRectangle,
      })
    );
  }

  cancelSelectionRectangle(rectangleId: string) {
    this.store.dispatch(SharedGraphicalTakeoffActions.cancelSelectionRectangle({ rectangleId }));
  }

  cancelAllSelectionRectangles() {
    this.store.dispatch(SharedGraphicalTakeoffActions.cancelAllSelectionRectangles());
  }

  updateSelectionRectangleStatus(
    status: SelectionRectangleStatus,
    rectangleId: string,
    text?: string,
    itemId?: string
  ) {
    this.store.dispatch(
      SharedGraphicalTakeoffActions.updateSelectionRectangleStatus({ status, rectangleId, text, itemId })
    );
  }

  changeCanvasMode(mode: MODES) {
    this._canvasMode.set(mode);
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

  toggleIsInitializedCanvasManager(initialize: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsInitializedCanvasManager({ initialize }));
  }

  toggleIsCanvasViewportSet(isSet: boolean) {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleIsCanvasViewportSet({ isSet }));
  }

  setPointText(showPointText: 'always' | 'whenSelected' | 'never') {
    this.store.dispatch(SharedGraphicalTakeoffActions.setPointText({ showPointText }));
  }

  setSegmentLength(showSegmentLengths: 'always' | 'whenSelected' | 'never') {
    this.store.dispatch(SharedGraphicalTakeoffActions.setSegmentLength({ showSegmentLengths }));
  }

  setVerticalLength(showVerticalLengths: 'always' | 'whenSelected' | 'never') {
    this.store.dispatch(SharedGraphicalTakeoffActions.setVerticalLength({ showVerticalLengths }));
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

  overrideUncountAnnotation() {
    this.store.dispatch(SharedGraphicalTakeoffActions.overrideUncountAnnotation());
  }

  toggleUncountAnnotation() {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleUncountAnnotation());
  }

  overrideDisconnect() {
    this.store.dispatch(SharedGraphicalTakeoffActions.overrideDisconnect());
  }

  toggleDisconnect() {
    this.store.dispatch(SharedGraphicalTakeoffActions.toggleDisconnect());
  }

  requestIsoInput(group: LengthTakeoffAnnotationGroup) {
    this.store.dispatch(SharedGraphicalTakeoffActions.requestIsoInput({ group }));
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

  annotationGroupsLoaded(annotationGroups: AnnotationGroup[]) {
    this.store.dispatch(SharedGraphicalTakeoffActions.annotationGroupsLoaded({ annotationGroups }));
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

  setAutoBranchingRoutesInfo(info: AutoBranchingRoutesInfo) {
    this.autoBranchingRoutesInfo.set(info);
  }

  private readonly _reloadAnnotationsOnCanvas$ = new Subject<void>();
  readonly reloadAnnotationsOnCanvas$ = this._reloadAnnotationsOnCanvas$.asObservable();

  reloadAnnotationsOnCanvas() {
    this._reloadAnnotationsOnCanvas$.next();
  }

  private waitDrawingLoadedForAnnotationsRequested = new Subject<void>();

  async waitDrawingLoadedForAnnotations(annotationGroups: AnnotationGroup[]) {
    this.waitDrawingLoadedForAnnotationsRequested.next();
    if (annotationGroups.length < 1) {
      // no particular drawing needed, the loaded one is ok
      return true;
    }

    const drawingId = annotationGroups[0].drawingId;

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
    this.store.dispatch(
      SharedGraphicalTakeoffActions.downloadActiveDrawing({ annotationGroups: this.loadedAnnotationGroups() })
    );
  }

  setNextDrawingViewport(nextDrawingViewport: DrawingViewport) {
    this.store.dispatch(SharedGraphicalTakeoffActions.nextDrawingViewport({ nextDrawingViewport }));
  }

  displayCanvasTooltip(tooltipInfo: CanvasTooltipInfo) {
    this.canvasTooltip.set(tooltipInfo);
  }

  setSelectionInfo(info: SelectionInfo) {
    this.selectionInfo.set(info);
  }

  linkToEstimating() {
    const selectedAnnotationGroup = this.annotationsApi.selectedAnnotationGroups()[0];

    const { takeoffId } = this.takeoffInProgress();

    this.annotationsApi.linkAnnotationGroup(selectedAnnotationGroup.id, takeoffId);

    this.setSelectionInfo(undefined);
  }

  setShowAddEndpointPopup(show: boolean) {
    this.showAddEndpointPopup.set(show);
  }

  activateSelectEndpointMode(startPointIds: string[]) {
    this.isSelectingEndpointOnDrawing.set(true);
    this.startPointsForConnection.set(startPointIds);
  }

  cancelSelectEndpointMode() {
    this.isSelectingEndpointOnDrawing.set(false);
    this.startPointsForConnection.set([]);
  }

  activateCreateEndpointOnDrawing(startPointIds: string[]) {
    this.isCreatingEndpointOnDrawing.set(true);
    this.startPointsForConnection.set(startPointIds);

    this.setCanvasTool({ name: AnnotationGroupType.manualCountTakeoff }, false);
  }

  createEndpointOnDrawingNextStep(groupId: string) {
    this.isCreatingEndpointOnDrawing.set(false);

    this.selectAnnotationsByMeasurementIdsOnDrawing([groupId], this.loadedDrawingId(), false);

    this.setShowAddEndpointPopup(true);
  }

  cancelCreateEndpointOnDrawing() {
    this.isCreatingEndpointOnDrawing.set(false);
    this.startPointsForConnection.set([]);

    this.resetActiveTool();
  }

  resetStartPointsForConnection() {
    this.startPointsForConnection.set([]);
  }

  toggleSearchText() {
    this.isSearchTextVisible.set(!this.isSearchTextVisible());
  }

  closeSearchText(): void {
    if (this.isSearchTextVisible()) {
      this.clearTextSearchHighlights();
      this.isSearchTextVisible.set(false);
    }
  }

  highlightTextSearchResults(highlights: TextSearchHighlight[], activeIndex: number): void {
    this.textSearchHighlights.set(highlights);
    this.activeTextHighlightIndex.set(activeIndex);
  }

  clearTextSearchHighlights(): void {
    this.textSearchHighlights.set([]);
    this.activeTextHighlightIndex.set(-1);
  }
}
