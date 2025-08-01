import { Injectable } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { AnnotationDeleteProcessor } from '../framework/core/annotation-delete.processor';

@Injectable({
  providedIn: 'root',
})
export class SelectionRectangleService {

  readonly selectionRectangle = this.sharedGraphicalTakeoffFacade.selectionRectangle;

  
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, 
    private annotationDeleteProcessor: AnnotationDeleteProcessor
  ){}
  
  
  cancelSelectionRectangle(){
    if (this.selectionRectangle()) {
      this.annotationDeleteProcessor.deleteObject({...this.selectionRectangle(), forceDelete: true},true);
      this.sharedGraphicalTakeoffFacade.cancelSelectionRectangle();
      this.sharedGraphicalTakeoffFacade.hideSelectionRectangleButtons();
    }
  }
  
}
