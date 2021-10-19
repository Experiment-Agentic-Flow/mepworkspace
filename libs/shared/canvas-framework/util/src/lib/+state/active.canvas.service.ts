import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MODES } from '../config/constants';

@Injectable({
  providedIn: 'root'
})
export class ActiveCanvasService {

  public annotationMode = new BehaviorSubject(MODES.select);
  public activeTool = new BehaviorSubject('');

  setAnnotationMode(mode: MODES) {
    this.annotationMode.next(mode);
  }

  setActiveTool(tool: string) {
    this.activeTool.next(tool);
  }
}
