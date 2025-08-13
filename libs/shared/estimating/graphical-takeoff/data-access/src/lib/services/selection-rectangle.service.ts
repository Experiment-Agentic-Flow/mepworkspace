import { Injectable, Signal, signal } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle, SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../framework/+state/active-canvas';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class SelectionRectangleService {

  private selectionRectangleAnnotation: FabricSelectionRectangle = null;

  readonly selectionRectangle: Signal<SelectionRectangle> = this.sharedGraphicalTakeoffFacade.selectionRectangle;
  
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, 
  ){
    ActiveCanvas.position$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.repositionSelectionRectangleButtons();
    });

  }
  
  saveSelectionRectangle(rectangleToSave: FabricSelectionRectangle) {
    this.sharedGraphicalTakeoffFacade.saveSelectionRectangle(rectangleToSave.oCoords, rectangleToSave.aCoords);
    this.selectionRectangleAnnotation = rectangleToSave;
    
  }
  
  cancelSelectionRectangle(){
    const canvas = this.selectionRectangleAnnotation?.canvas;
    if (canvas) {
      canvas.remove(this.selectionRectangleAnnotation);
      canvas.requestRenderAll();
      
      this.sharedGraphicalTakeoffFacade.cancelSelectionRectangle();
      this.selectionRectangleAnnotation = null;
    }
  }

  repositionSelectionRectangleButtons() {
    if (this.selectionRectangleAnnotation) {
      this.selectionRectangleAnnotation.setCoords();
      this.saveSelectionRectangle(this.selectionRectangleAnnotation);

    }
  }
  
}
