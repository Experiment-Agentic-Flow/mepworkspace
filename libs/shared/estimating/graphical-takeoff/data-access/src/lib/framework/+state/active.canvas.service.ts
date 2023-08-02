import { Injectable } from '@angular/core';
import { UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasCommand, CanvasTool, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { BehaviorSubject, race, Subject } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { MODES } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';

export interface NextTakeoff {
  takeoffId: string;
  command: CanvasCommand;
  isLinkToEstimatingStep: boolean;
  canDraw: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ActiveCanvasService {
  annotationMode = new BehaviorSubject(MODES.select);
  activeTool$ = new BehaviorSubject<CanvasTool | undefined>(undefined);

  /** the name of boolean parameter is "isExternal" - if true should not send message to estimating via signalR */
  cancelRun$ = new Subject<boolean>();

  private takeoffEditingEnabledSubject = new BehaviorSubject<boolean>(true);
  takeoffEditingDisabled$ = this.takeoffEditingEnabledSubject.pipe(map((enabled) => !enabled));
  get takeoffEditingEnabled(): boolean {
    return this.takeoffEditingEnabledSubject.getValue();
  }

  private nextTakeoffSubject = new BehaviorSubject<NextTakeoff>(null);
  nextTakeoff$ = this.nextTakeoffSubject.asObservable();
  get nextTakeoff() {
    return this.nextTakeoffSubject.getValue();
  }

  private multiPageRunInProgressSubject = new BehaviorSubject<boolean>(false);
  multiPageRunInprogress$ = this.multiPageRunInProgressSubject.asObservable();
  public get isMultiPageRunInprogress() {
    return this.multiPageRunInProgressSubject.getValue();
  }

  private currentMultiPageRunInfoSubject = new BehaviorSubject<MultiPageRunInfo>(null);
  currentMultiPageRunInfo$ = this.currentMultiPageRunInfoSubject.asObservable();
  public get currentMultiPageRunInfo() {
    return this.currentMultiPageRunInfoSubject.getValue();
  }

  private initializedCanvasManagerSubject = new BehaviorSubject<boolean>(false);
  initializedCanvasManager$ = this.initializedCanvasManagerSubject.asObservable();
  get isInitializedCanvasManager(): boolean {
    return this.initializedCanvasManagerSubject.getValue();
  }

  private isCanvasViewportSetSubject = new BehaviorSubject<boolean>(false);
  isCanvasViewportSet$ = this.isCanvasViewportSetSubject.asObservable();

  private polarModeSubject = new BehaviorSubject<boolean>(false);
  polarMode$ = this.polarModeSubject.asObservable();

  private drawingCompareModeSubject = new BehaviorSubject<boolean>(false);
  drawingCompareMode$ = this.drawingCompareModeSubject.asObservable();

  private pointTextSubject = new BehaviorSubject<boolean>(false);
  pointText$ = this.pointTextSubject.asObservable();

  private reviewOnDrawingInProgressSubject = new BehaviorSubject<boolean>(false);
  reviewOnDrawingInProgress$ = this.reviewOnDrawingInProgressSubject.asObservable();
  get isReviewOnDrawingInProgress(): boolean {
    return this.reviewOnDrawingInProgressSubject.getValue();
  }

  private secondarySearchAreaInProgressSubject = new BehaviorSubject<boolean>(false);
  get isSecondarySearchAreaInProgress(): boolean {
    return this.secondarySearchAreaInProgressSubject.getValue();
  }

  private isCrossHairEnabledSubject = new BehaviorSubject<boolean>(false);
  isCrossHairEnabled$ = this.isCrossHairEnabledSubject.asObservable();
  public get isCrossHairEnabled(): boolean {
    return this.isCrossHairEnabledSubject.getValue();
  }

  private toggleAnnotationsSubject = new BehaviorSubject<boolean>(false);
  toggleAnnotations$ = this.toggleAnnotationsSubject.asObservable();
  public get hideAnnotations(): boolean {
    return this.toggleAnnotationsSubject.getValue();
  }

  private areAnyAnnotationsLoadedSubject = new BehaviorSubject<boolean>(false);
  areAnyAnnotationsLoaded$ = this.areAnyAnnotationsLoadedSubject.asObservable();

  private loadedDrawingIdSubject = new BehaviorSubject<string>(null);
  loadedDrawingId$ = this.loadedDrawingIdSubject.asObservable();

  private loadAnnotationsRequestedSubject = new Subject<void>();
  loadAnnotationsRequested$ = this.loadAnnotationsRequestedSubject.asObservable();

  enableTakeoffEditing() {
    this.takeoffEditingEnabledSubject.next(true);
  }

  disableTakeoffEditing() {
    this.takeoffEditingEnabledSubject.next(false);
  }

  cancelRun(isExternal: boolean) {
    this.clearNextTakeoff();
    this.cancelRun$.next(isExternal);
    const runInfo = this.currentMultiPageRunInfo;
    if (runInfo?.isNew) {
      CallbackInvoker.invokeDeleteAnnotationCallBack({ groupId: runInfo.groupId });
    }
    this.clearMultiPageRunInfo();
  }

  setNextTakeoff(nextTakeoff: NextTakeoff) {
    this.nextTakeoffSubject.next(nextTakeoff);
  }

  clearNextTakeoff() {
    this.nextTakeoffSubject.next(null);
  }

  setMultiPageRunInfo(multiPageRunInfo: MultiPageRunInfo) {
    this.multiPageRunInProgressSubject.next(true);
    this.currentMultiPageRunInfoSubject.next(multiPageRunInfo);
  }

  clearMultiPageRunInfo() {
    this.multiPageRunInProgressSubject.next(false);
    this.currentMultiPageRunInfoSubject.next(null);
  }

  setAnnotationMode(mode: MODES) {
    this.annotationMode.next(mode);
  }

  setActiveTool(tool: CanvasTool) {
    this.activeTool$.next(tool);
  }

  setPolarMode(state: boolean) {
    this.polarModeSubject.next(state);
  }

  setDrawingCompareMode(state: boolean) {
    this.drawingCompareModeSubject.next(state);
  }

  setPointText(state: boolean) {
    this.pointTextSubject.next(state);
  }

  toggleCrosshair(state: boolean) {
    this.isCrossHairEnabledSubject.next(state);
  }

  toggleAnnotations(state: boolean) {
    this.toggleAnnotationsSubject.next(state);
  }

  setReviewOnDrawingInProgress(state: boolean) {
    this.reviewOnDrawingInProgressSubject.next(state);
  }

  setSecondarySearchAreaInProgress(state: boolean) {
    this.secondarySearchAreaInProgressSubject.next(state);
  }

  setInitializedCanvasManager() {
    this.initializedCanvasManagerSubject.next(true);
  }

  resetInitializedCanvasManager() {
    this.initializedCanvasManagerSubject.next(false);
  }

  toggleIsCanvasViewportSet(value: boolean) {
    this.isCanvasViewportSetSubject.next(value);
  }

  setAnyAnnotationsLoaded(isLoaded: boolean) {
    this.areAnyAnnotationsLoadedSubject.next(isLoaded);
  }

  setLoadedDrawingId(drawingId: string) {
    this.loadedDrawingIdSubject.next(drawingId);
  }

  emitLoadAnnotationsRequested() {
    this.loadAnnotationsRequestedSubject.next();
  }

  /**
   * Runs the given callback when CanvasManager is initialized (immediately if already initialized).
   */
  whenCanvasManagerIsInitialized(callback: () => void) {
    this.initializedCanvasManager$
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

  async waitDrawingLoadedForAnnotations(annotations: UngroupedAnnotation[]) {
    if (annotations.length < 1) {
      // no particular drawing needed, the loaded one is ok
      return true;
    }

    const drawingId = annotations[0].drawingId;

    const loadedDrawingId = await race(
      this.loadedDrawingId$.pipe(filter((loadedId) => loadedId === drawingId)),
      this.loadAnnotationsRequested$
    )
      .pipe(take(1))
      .toPromise();
    if (!loadedDrawingId) {
      // another annotations load was requested, forget this
      return false;
    }

    return true;
  }
}
