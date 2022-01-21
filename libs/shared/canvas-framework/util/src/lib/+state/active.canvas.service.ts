import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MODES } from '../config/constants';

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

  private multiPageRunInProgressSubject = new BehaviorSubject<boolean>(false);
  multiPageRunInprogress$ = this.multiPageRunInProgressSubject.asObservable();
  public get isMultiPageRunInprogress(): boolean {
    return this.multiPageRunInProgressSubject.getValue();
  }

  private previousRunInfoSubject = new BehaviorSubject<any>(null);
  previousRunInfo$ = this.previousRunInfoSubject.asObservable();
  public get previousRunInfo(): any {
    return this.previousRunInfoSubject.getValue();
  }
  
  setMultiPageRun(state: boolean, runInfo: any) {
    this.multiPageRunInProgressSubject.next(state);
    this.previousRunInfoSubject.next(runInfo);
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

  setPointText(state:boolean){
    this.pointTextSubject.next(state);
  }

  setReviewOnDrawingInProgress(state: boolean) {
    this.reviewOnDrawingInProgressSubject.next(state);
  }

  setSecondarySearchAreaInProgress(state: boolean) {
    this.secondarySearchAreaInProgressSubject.next(state);
  }
}
