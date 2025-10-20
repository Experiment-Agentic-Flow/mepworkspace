import { Injectable, Signal, signal } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle, SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../framework/+state/active-canvas';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Calculate from '../framework/core/calculate';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';

@Injectable({
  providedIn: 'root',
})
export class SelectionRectangleService {

  private selectionRectangleAnnotation: FabricSelectionRectangle = null;

  readonly selectionRectangle: Signal<SelectionRectangle> = this.sharedGraphicalTakeoffFacade.selectionRectangle;
  
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, 
    private calculate: Calculate,
    private imageService: ImageService,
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

  updateSelectionRectangleStyle(
    styles: Partial<{ fill: string, stroke: string, opacity: number, strokeDashArray: number[], strokeWidth: number }>
  ): void {
    if (this.selectionRectangleAnnotation) {
      this.selectionRectangleAnnotation.set(styles);
      if (this.selectionRectangleAnnotation.canvas) {
        this.selectionRectangleAnnotation.canvas.requestRenderAll();
      }
      this.repositionSelectionRectangleButtons();
    }
  }

   async getSelectionAsImageUrl(pngPath: string) {
    const { patternHeight, patternWidth, patternX, patternY } = this.calculatePatternArea(this.selectionRectangleAnnotation);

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
