import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import Constants from '../config/constants';

@Injectable({
  providedIn: 'root'
})
export class ActiveCanvasService {

  public annotationMode = new BehaviorSubject(Constants.MODES.select);
  public activeTool = new BehaviorSubject(Constants.MODES.select);

  setAnnotationMode(mode: string) {
    this.annotationMode.next(mode.toLowerCase());
  }

  setActiveTool(tool: string) {
    this.activeTool.next(tool);
  }
}