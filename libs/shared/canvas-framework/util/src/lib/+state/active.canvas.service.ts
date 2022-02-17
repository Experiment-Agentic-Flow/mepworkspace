import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import Constants, { MODES } from '../config/constants';
import ActiveCanvas from './active-canvas';

@Injectable({
  providedIn: 'root',
})
export class ActiveCanvasService {
  public annotationMode = new BehaviorSubject(MODES.select);
  public activeTool$ = new BehaviorSubject('');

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

  private crossHairSubject = new BehaviorSubject<boolean>(false);
  isCrossHairEnabled$ = this.crossHairSubject.asObservable();
  public get isCrossHairActive(): boolean {
    return this.crossHairSubject.getValue();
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

  setCrosshairStatus(state: boolean) {
    ActiveCanvas.isCrosshairMode = state;
    this.crossHairSubject.next(state);
  }

  setReviewOnDrawingInProgress(state: boolean) {
    this.reviewOnDrawingInProgressSubject.next(state);
  }

  setSecondarySearchAreaInProgress(state: boolean) {
    this.secondarySearchAreaInProgressSubject.next(state);
  }
}
