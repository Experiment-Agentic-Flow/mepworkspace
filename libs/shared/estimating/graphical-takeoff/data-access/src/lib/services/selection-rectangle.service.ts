import { effect, Injectable, Signal, signal } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle, SelectionRectangle, SelectionRectangleStatus } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../framework/+state/active-canvas';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import Calculate from '../framework/core/calculate';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';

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
  
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, 
    private calculate: Calculate,
    private imageService: ImageService,
  ){
    ActiveCanvas.position$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.repositionSelectionRectangleButtons();
    });
    
    //This is the code required to keep selection rectangles in sync with drawing changes
    //Sorry did more code than I realised for the task I was on
    //Just comment out when required
    // effect(() => {
   
    //   const loadedDrawing = this.sharedGraphicalTakeoffFacade.loadedDrawingId();

    //   //when drawing changes, clear all selection rectangles from the canvas that are not for the current drawing and add the ones that are
    //   if (loadedDrawing !== this.currentDrawingId) {
    //     this.currentDrawingId = loadedDrawing;
    //     this.selectionRectangleAnnotations.forEach(rectangle => {
    //       if (rectangle){
    //         if (rectangle.drawingId !== this.sharedGraphicalTakeoffFacade.loadedDrawingId()) {
    //           if (this.canvas) {
    //             this.canvas.remove(rectangle);
    //             this.canvas.requestRenderAll();
    //           }
    //         } else{
    //           if (this.canvas) {
    //             this.canvas.add(rectangle);
    //             this.canvas.requestRenderAll();
    //           }
    //         }
    //       }
    //     });
    //     this.repositionSelectionRectangleButtons();
    //   }
    // });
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

  updateSelectionRectangleStatus(status: SelectionRectangleStatus, rectangleId: string, text?: string): void {
    this.sharedGraphicalTakeoffFacade.updateSelectionRectangleStatus(status, rectangleId, text);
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

  // lockSelectionRectangle(rectangleId: string): void {
  //   const selectionRectangle = this.selectionRectangleAnnotations.find(r => r.id === rectangleId);
  //   if (!selectionRectangle) {
  //     return;
  //   }

  //   selectionRectangle.set({
  //     selectable: false,
  //     evented: false,
  //     hasControls: false,
  //     lockMovementX: true,
  //     lockMovementY: true,
  //     lockScalingX: true,
  //     lockScalingY: true,
  //     lockRotation: true,
  //   } as any);

  //   if (selectionRectangle.canvas) {
  //     selectionRectangle.canvas.requestRenderAll();
  //   }
  // }

  lockAllSelectionRectangles(): void {
    this.selectionRectangleAnnotations.forEach(rectangle => {
      if (rectangle) {
        rectangle.set({
          selectable: false,
          evented: false,
          hasControls: false,
          perPixelTargetFind: false,
          lockMovementX: true,
          lockMovementY: true,
          lockScalingX: true,
          lockScalingY: true,
          lockRotation: true,
        } as any);
      }
      if (rectangle.canvas) {
        rectangle.canvas.requestRenderAll();
      }
    });

    if (this.selectionRectangleAnnotations.length > 0 && this.selectionRectangleAnnotations[0].canvas) {
      this.selectionRectangleAnnotations[0].canvas.requestRenderAll();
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
