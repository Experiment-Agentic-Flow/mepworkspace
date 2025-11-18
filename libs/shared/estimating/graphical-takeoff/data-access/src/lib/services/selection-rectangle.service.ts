import { effect, Injectable, Signal } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle, SelectionRectangle, SelectionRectangleStatus } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../framework/+state/active-canvas';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import Calculate from '../framework/core/calculate';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';
import { Actions, ofType } from '@ngrx/effects';
import { drawingSelected } from '@hcworkspace/shared/estimating/schedules/data-access';

@Injectable({
  providedIn: 'root',
})
export class SelectionRectangleService {

  private canvas;
  private selectionRectangleAnnotations: FabricSelectionRectangle[] = [];

  readonly selectionRectangles: Signal<SelectionRectangle[]> = this.sharedGraphicalTakeoffFacade.selectionRectangles;
  readonly currentSelectionRectangle: Signal<SelectionRectangle | null> = this.sharedGraphicalTakeoffFacade.selectionRectangleInProgress;
  readonly cancelAllSelectionRectangles$ = this.sharedGraphicalTakeoffFacade.cancelAllSelectionRectangles$;
  private currentDrawingId: string = null;
  
  private readonly selectedDrawing = toSignal(
    this.actions$.pipe(ofType(drawingSelected)),
    { initialValue: null }
  );
  
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, 
    private calculate: Calculate,
    private imageService: ImageService,
    private actions$: Actions,
  ){
    ActiveCanvas.position$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.repositionSelectionRectangleButtons();
    });
    
    // Listen to drawing selection changes using effect
    effect(() => {
      const action = this.selectedDrawing();
      if (!action) return;
      
      const newDrawingId = action.drawing.id;
      
      // When drawing changes, batch remove/add rectangles
      if (newDrawingId !== this.currentDrawingId) {
        this.currentDrawingId = newDrawingId;
        if (this.canvas) {
          // Rectangles for the new drawing before removing
          const rectanglesToAdd = this.selectionRectangleAnnotations.filter(
            rectangle => rectangle && rectangle.drawingId === newDrawingId
          );
          
          // Remove all rectangles without rendering
          this.selectionRectangleAnnotations.forEach(rectangle => {
            if (rectangle) {
              this.canvas.remove(rectangle);
            }
          });
          
          // Add only rectangles for the current drawing
          rectanglesToAdd.forEach(rectangle => {
            this.canvas.add(rectangle);
          });
          
          // Render and reposition AFTER viewport is centered
          this.canvas.requestRenderAll();
          
          // Only reposition buttons for rectangles that are now visible
          if (rectanglesToAdd.length > 0) {
            this.repositionSelectionRectangleButtons();
          }
        }
      }
    });
  }

  getSelectionRectanglesForDrawing(drawingId: string): SelectionRectangle[] {
    return this.selectionRectangles().filter(r => r.drawingId === drawingId);
  }
  
  saveSelectionRectangle(annotationRectangle: FabricSelectionRectangle) {
    //save a reference to the canvas if not already set
    if (!this.canvas) {
      this.canvas = annotationRectangle.canvas;
    }

    const savedRectangle = this.selectionRectangles().find(r => r.id === annotationRectangle.id);
    let rectangleToSave: SelectionRectangle;
    if (savedRectangle) {
      //update existing
      rectangleToSave = {
        ...savedRectangle,
        rectCoords: annotationRectangle.oCoords,
        patternCoords: annotationRectangle.aCoords,
      }
    } else {
      //new
      rectangleToSave = {
        rectCoords: annotationRectangle.oCoords,
        patternCoords: annotationRectangle.aCoords,
        id: annotationRectangle.id,
        drawingId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        status: SelectionRectangleStatus.InProgress,
      }
    }

    this.sharedGraphicalTakeoffFacade.saveSelectionRectangle(rectangleToSave);
    this.selectionRectangleAnnotations = this.selectionRectangleAnnotations.filter(r => r.id !== rectangleToSave.id);
    this.selectionRectangleAnnotations.push(annotationRectangle);
  }
  
  cancelSelectionRectangle(rectangleId: string) {
    const selectionRectangleToCancel = this.selectionRectangleAnnotations.find(r => r.id === rectangleId);
    if (selectionRectangleToCancel) {
       const canvas = selectionRectangleToCancel?.canvas;
      if (canvas) {
        canvas.remove(selectionRectangleToCancel);
        canvas.requestRenderAll();
        
        this.sharedGraphicalTakeoffFacade.cancelSelectionRectangle(rectangleId);
        this.selectionRectangleAnnotations = this.selectionRectangleAnnotations.filter(r => r.id !== rectangleId);
      }
    }
  }

  cancelAllSelectionRectangles() {
    this.selectionRectangleAnnotations.forEach(rectangle => {
      const canvas = rectangle?.canvas;
      if (canvas) {
        canvas.remove(rectangle);
        canvas.requestRenderAll();
      }
    });
    this.selectionRectangleAnnotations = [];
    this.sharedGraphicalTakeoffFacade.cancelAllSelectionRectangles();
  }

  repositionSelectionRectangleButtons(): void {
    this.selectionRectangleAnnotations.forEach(rectangle => {
      if (rectangle) {
        rectangle.setCoords();
        
        this.saveSelectionRectangle(rectangle);
      }
    });
    
  }

  updateSelectionRectangleStatus(status: SelectionRectangleStatus, rectangleId: string, text?: string, scheduleId?: string): void {
    this.sharedGraphicalTakeoffFacade.updateSelectionRectangleStatus(status, rectangleId, text, scheduleId);
  }

  updateSelectionRectangleStyle(
    styles: Partial<{ fill: string, stroke: string, opacity: number, strokeDashArray: number[], strokeWidth: number }>, 
    rectangleId: string): void {
    const selectionRectangleToUpdate = this.selectionRectangleAnnotations.find(r => r.id === rectangleId);

    if (selectionRectangleToUpdate) {
      selectionRectangleToUpdate.set(styles);
      if (selectionRectangleToUpdate.canvas) {
        selectionRectangleToUpdate.canvas.requestRenderAll();
      }
      this.repositionSelectionRectangleButtons();
    }
  }

   async getSelectionAsImageUrl(pngPath: string, rectangleId: string) {
    const selectionRectangle = this.selectionRectangleAnnotations.find(r => r.id === rectangleId);

    if (!selectionRectangle) {
      return null;
    }

    const { patternHeight, patternWidth, patternX, patternY } = this.calculatePatternArea(selectionRectangle);

    if (
      this.isValidCoordinate(patternWidth) &&
      this.isValidCoordinate(patternHeight) &&
      this.isValidCoordinate(patternX) &&
      this.isValidCoordinate(patternY)
    ) {

      const area = [{
        width: patternWidth,
        height: patternHeight,
        x: patternX,
        y: patternY,
      }];

      var snapshoturls =  await this.imageService.getCroppedImageDataURLs(area, pngPath, 0);

      return snapshoturls[0];
    }
    return null;
  }

  private isValidCoordinate(coordinate: number): boolean {
    return !isNaN(coordinate) && coordinate !== 0;
  }

  private calculatePatternArea(object: fabric.Rect) {
    const { x, y } = this.calculate.getPatternCoordsFromCanvasCoords(object.left, object.top);
    const vectorRasterDpiRatio = PNG_CONVERSION_DPI / this.sharedGraphicalTakeoffFacade.dpi();

    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const is90DegreesRotation = Calculate.is90DegreesRotation(img.angle);
    // transpose width and height for 90 degrees rotation
    const width = is90DegreesRotation ? object.height : object.width;
    const height = is90DegreesRotation ? object.width : object.height;

    const patternWidth = width * vectorRasterDpiRatio;
    const patternHeight = height * vectorRasterDpiRatio;

    return { patternWidth, patternHeight, patternX: x, patternY: y };
  }
  
}
