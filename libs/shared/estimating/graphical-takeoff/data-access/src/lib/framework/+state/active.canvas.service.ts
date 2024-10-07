import { Injectable } from '@angular/core';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasTool, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import CallbackInvoker from '../core/callback-invoker';

@Injectable({
  providedIn: 'root',
})
export class ActiveCanvasService {
  activeTool$ = new BehaviorSubject<CanvasTool | undefined>(undefined);
  get activeTool() {
    return this.activeTool$.getValue();
  }

  /** the name of boolean parameter is "isExternal" - if true should not send message to estimating via signalR */
  cancelRun$ = new Subject<boolean>();

  private takeoffEditingEnabledSubject = new BehaviorSubject<boolean>(true);
  takeoffEditingDisabled$ = this.takeoffEditingEnabledSubject.pipe(map((enabled) => !enabled));
  get takeoffEditingEnabled(): boolean {
    return this.takeoffEditingEnabledSubject.getValue();
  }

  private takeoffInProgressSubject = new BehaviorSubject<TakeoffInProgress>(null);
  takeoffInProgress$ = this.takeoffInProgressSubject.asObservable();
  get takeoffInProgress() {
    return this.takeoffInProgressSubject.getValue();
  }

  private currentMultiPageRunInfoSubject = new BehaviorSubject<MultiPageRunInfo>(null);
  currentMultiPageRunInfo$ = this.currentMultiPageRunInfoSubject.asObservable();
  get currentMultiPageRunInfo() {
    return this.currentMultiPageRunInfoSubject.getValue();
  }

  isMultiPageRunInProgress$ = this.currentMultiPageRunInfo$.pipe(map((info) => Boolean(info)));
  get isMultiPageRunInProgress() {
    return Boolean(this.currentMultiPageRunInfoSubject.getValue());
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

  private isCrossHairEnabledSubject = new BehaviorSubject<boolean>(false);
  isCrossHairEnabled$ = this.isCrossHairEnabledSubject.asObservable();
  get isCrossHairEnabled(): boolean {
    return this.isCrossHairEnabledSubject.getValue();
  }

  private toggleAnnotationsSubject = new BehaviorSubject<boolean>(false);
  toggleAnnotations$ = this.toggleAnnotationsSubject.asObservable();
  get hideAnnotations(): boolean {
    return this.toggleAnnotationsSubject.getValue();
  }

  private areAnyAnnotationsLoadedSubject = new BehaviorSubject<boolean>(false);
  areAnyAnnotationsLoaded$ = this.areAnyAnnotationsLoadedSubject.asObservable();

  private loadAnnotationsRequestedSubject = new Subject<void>();
  loadAnnotationsRequested$ = this.loadAnnotationsRequestedSubject.asObservable();

  enableTakeoffEditing() {
    this.takeoffEditingEnabledSubject.next(true);
  }

  disableTakeoffEditing() {
    this.takeoffEditingEnabledSubject.next(false);
  }

  cancelRun(isExternal: boolean) {
    this.clearTakeoffInProgress();
    this.cancelRun$.next(isExternal);
    const runInfo = this.currentMultiPageRunInfo;
    if (runInfo?.isNew) {
      CallbackInvoker.invokeDeleteAnnotationCallBack({ groupId: runInfo.groupId });
    }
    this.clearMultiPageRunInfo();
  }

  setTakeoffInProgress(takeoffInProgress: TakeoffInProgress) {
    this.takeoffInProgressSubject.next(takeoffInProgress);
  }

  clearTakeoffInProgress() {
    this.takeoffInProgressSubject.next(null);
  }

  setMultiPageRunInfo(multiPageRunInfo: MultiPageRunInfo) {
    this.currentMultiPageRunInfoSubject.next(multiPageRunInfo);
  }

  clearMultiPageRunInfo() {
    this.currentMultiPageRunInfoSubject.next(null);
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
}
