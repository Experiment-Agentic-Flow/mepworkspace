import { Injectable, signal } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { AnnotationDeleteProcessor } from '../framework/core/annotation-delete.processor';
import { FabricSelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class SelectionRectangleService {

  // Signal to hold the selection rectangle annotation including coocrdinates
  readonly selectionRectangle = signal<FabricSelectionRectangle>(null);
  annotation: any = null;
  
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, 
    private annotationDeleteProcessor: AnnotationDeleteProcessor
  ){}
  
  saveSelectionRectangle(rectangleToSave: FabricSelectionRectangle) {
    this.sharedGraphicalTakeoffFacade.saveSelectionRectangle(rectangleToSave);
    this.displaySelectionRectangleButtons(rectangleToSave);
  }
  
  cancelSelectionRectangle(){
    if (this.selectionRectangle()) {
      this.annotationDeleteProcessor.deleteObject({...this.selectionRectangle(), forceDelete: true},true);
      this.sharedGraphicalTakeoffFacade.cancelSelectionRectangle();
      this.hideSelectionRectangleButtons();
    }
  }

  displaySelectionRectangleButtons(annotation: any) {
    this.annotation = annotation;
    this.selectionRectangle.set({...annotation});
  }

   hideSelectionRectangleButtons() {
     this.annotation = null;
    this.selectionRectangle.set(null);
  }

  repositionSelectionRectangleButtons() {
    if (this.selectionRectangle()) {
      this.annotation.setCoords();
      this.selectionRectangle.set({...this.annotation});
    }
  }
  
}
