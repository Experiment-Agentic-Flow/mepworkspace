import { Injectable } from '@angular/core';
import { AnnotationGroup, LinkedViewStep } from '@hcworkspace/shared/annotations/model';
import { CanvasManager} from '@hcworkspace/shared/canvas-framework/util';
import { BehaviorSubject, Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {
 
  onLinkAdded: BehaviorSubject<LinkedViewStep> = new BehaviorSubject(LinkedViewStep.firstLinkAdded);
  linkAdded$ = this.onLinkAdded.asObservable();
 
  constructor() {}
}