import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MODES } from '../config/constants';

@Injectable({
  providedIn: 'root',
})
export class ActiveCanvasService {
  public annotationMode = new BehaviorSubject(MODES.select);
  public activeTool = new BehaviorSubject('');

  public annotationMode = new BehaviorSubject(Constants.MODES.select);
  public activeTool = new BehaviorSubject(Constants.MODES.select);
  private polarModeSubject = new BehaviorSubject(false);
  polarMode$ = this.polarModeSubject.asObservable();

  setAnnotationMode(mode: string) {
    this.annotationMode.next(mode.toLowerCase());
  setAnnotationMode(mode: MODES) {
    this.annotationMode.next(mode);
  }

  setActiveTool(tool: string) {
    this.activeTool.next(tool);
  }

  setPolarMode(state: boolean) {
    this.polarModeSubject.next(state);
  }
}