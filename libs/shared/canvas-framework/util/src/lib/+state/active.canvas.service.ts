import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { MODES } from '../config/constants';

@Injectable({
  providedIn: 'root',
})
export class ActiveCanvasService {
  public annotationMode = new BehaviorSubject(MODES.select);
  public activeTool$ = new BehaviorSubject('');

  public cancelRun$ = new Subject();

  private initializedCanvasManagerSubject = new BehaviorSubject<boolean>(false);
  initializedCanvasManager$ = this.initializedCanvasManagerSubject.asObservable();

  private polarModeSubject = new BehaviorSubject<boolean>(false);
  polarMode$ = this.polarModeSubject.asObservable();

  private pointTextSubject = new BehaviorSubject<boolean>(false);
  pointText$ = this.pointTextSubject.asObservable();

  private reviewOnDrawingInProgressSubject = new BehaviorSubject<boolean>(false);
  reviewOnDrawingInProgress$ = this.reviewOnDrawingInProgressSubject.asObservable();
  public get isReviewOnDrawingInProgress(): boolean {
    return this.reviewOnDrawingInProgressSubject.getValue();
  }
  private secondarySearchAreaInProgressSubject = new BehaviorSubject<boolean>(false);
  public get isSecondarySearchAreaInProgress(): boolean {
    return this.secondarySearchAreaInProgressSubject.getValue();
  }

  private isCrossHairEnabledSubject = new BehaviorSubject<boolean>(false);
  isCrossHairEnabled$ = this.isCrossHairEnabledSubject.asObservable();
  public get isCrossHairEnabled(): boolean {
    return this.isCrossHairEnabledSubject.getValue();
  }

  cancelRun(isExternal: boolean) {
    this.cancelRun$.next(isExternal);
  }

  setAnnotationMode(mode: MODES) {
    this.annotationMode.next(mode);
  }

  setActiveTool(tool: string) {
    this.activeTool$.next(tool);
  }

  setPolarMode(state: boolean) {
    this.polarModeSubject.next(state);
  }

  setPointText(state: boolean) {
    this.pointTextSubject.next(state);
  }

  toggleCrosshair(state: boolean) {
    this.isCrossHairEnabledSubject.next(state);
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
}
