import { Injectable, Signal, signal } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle, SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../framework/+state/active-canvas';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Calculate from '../framework/core/calculate';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';
import { th } from 'date-fns/locale';

@Injectable({
  providedIn: 'root',
})
export class SelectionRectangleService {

  private selectionRectangleAnnotations: FabricSelectionRectangle[] = [];

  readonly selectionRectangles: Signal<SelectionRectangle[]> = this.sharedGraphicalTakeoffFacade.selectionRectangles;
  readonly currentSelectionRectangle: Signal<SelectionRectangle | null> = this.sharedGraphicalTakeoffFacade.selectionRectangleInProgress;
  readonly cancelAllSelectionRectangles$ = this.sharedGraphicalTakeoffFacade.cancelAllSelectionRectangles$;
  
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, 
    private calculate: Calculate,
    private imageService: ImageService,
  ){
    ActiveCanvas.position$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.repositionSelectionRectangleButtons();
    });

  }

  getSelectionRectanglesForDrawing(drawingId: string): SelectionRectangle[] {
    return this.selectionRectangles().filter(r => r.drawingId === drawingId);
  }
  
  saveSelectionRectangle(rectangleToSave: FabricSelectionRectangle) {
    this.sharedGraphicalTakeoffFacade.saveSelectionRectangle(
      rectangleToSave.oCoords, rectangleToSave.aCoords, rectangleToSave.id, this.sharedGraphicalTakeoffFacade.loadedDrawingId());

    this.selectionRectangleAnnotations = this.selectionRectangleAnnotations.filter(r => r.id !== rectangleToSave.id);
    this.selectionRectangleAnnotations.push(rectangleToSave);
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

  repositionSelectionRectangleButtons() {
    this.selectionRectangleAnnotations.forEach(rectangle => {
      if (rectangle) {
        rectangle.setCoords();
        this.saveSelectionRectangle(rectangle);
      }
    });
    
  }

  updateSelectionRectangleStatus(inProgress: boolean, rectangleId: string): void {
    this.sharedGraphicalTakeoffFacade.updateSelectionRectangleStatus(inProgress, rectangleId);
  }

  updateSelectionRectangleStyle(
    styles: Partial<{ fill: string, stroke: string, opacity: number, strokeDashArray: number[], strokeWidth: number }>, rectangleId): void {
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
