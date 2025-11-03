import { Injectable } from '@angular/core';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricSelectionRectangle,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { FABRIC_MOUSE_EVENT_BUTTONS } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.handler';
import { SelectionRectangleService } from '../../services/selection-rectangle.service';

@Injectable({
  providedIn: 'root',
})
export class SelectionRectangleToolHandler extends CanvasToolHandler {
  private selectionRectangle: FabricSelectionRectangle;
  private mouseStartCoord: { x: number; y: number };

  constructor(
    private calculate: Calculate,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private selectionRectangleService: SelectionRectangleService,

  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === MiscFabricGroupType.selectionRectangle;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: MiscFabricGroupType.selectionRectangle,
      baseStrokeDashArray: [4, 4],
      strokeWidth: 0.5,
    };
  }

  onMouseDown(event) {
    if (event.button === FABRIC_MOUSE_EVENT_BUTTONS.middle) {
      return;
    }
    if (!this.selectionRectangle){
      this.options.groupId = ObjectUtils.generateGuid();
      
      this.mouseStartCoord = this.canvas.getPointer(event.e);
      
      this.selectionRectangle = this.objectFactory.buildRectangle(
        this.options,
        this.mouseStartCoord.y,
        this.mouseStartCoord.x,
        0,
        0
      ) as FabricSelectionRectangle;

      this.utilities.setObjectSpecialStyle(this.selectionRectangle);
      this.selectionRectangle.setCoords();
      this.canvas.add(this.selectionRectangle);
    }
  }

   onMouseUp(): void {
    if (this.selectionRectangle) {
      if (!this.selectionRectangle.isValidSize()) {
        this.canvas.remove(this.selectionRectangle);
        this.canvas.requestRenderAll();

        this.resetRun();
      } else {
        this.selectionRectangle.setCoords();

        this.utilities.moveToMainCanvas(this.selectionRectangle);
        this.canvas.remove(this.selectionRectangle);
        this.canvas.requestRenderAll();
        this.selectionRectangleService.saveSelectionRectangle(this.selectionRectangle);
        this.resetToolState();
      }
    }
  }

  onMouseMove(event) {
    if (this.selectionRectangle) {
      // Resize object as mouse moves
      const coords = this.canvas.getPointer(event.e);

      let width = coords.x - this.mouseStartCoord.x;
      let height = coords.y - this.mouseStartCoord.y;

      let left: number;
      let top: number;
      if (event.e.altKey) {
        left = this.mouseStartCoord.x;
        top = this.mouseStartCoord.y;
        width *= 2;
        height *= 2;
      } else {
        left = this.mouseStartCoord.x + 0.5 * width;
        top = this.mouseStartCoord.y + 0.5 * height;
      }

      this.calculate.setRectangleDimensions(this.selectionRectangle, Math.abs(width), Math.abs(height));
      this.selectionRectangle.set({ left, top });

      this.selectionRectangle.setCoords();
      this.canvas.requestRenderAll();
    }
  }

   private resetRun() {
    this.selectionRectangle = null;
  }
  

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.selectionRectangle?.canvas?.remove(this.selectionRectangle);
    this.resetToolState();
    this.canvas.requestRenderAll();

    return data;
  }

  protected resetToolState(): void {
    this.resetRun();
    super.resetToolState();
  }

  //To be done in a later story
  // private isValidCoordinate(coordinate: number): boolean {
  //   return !isNaN(coordinate) && coordinate !== 0;
  // }

  // private calculatePatternArea(object: fabric.Rect) {
  //   const { x, y } = this.calculate.getPatternCoordsFromCanvasCoords(object.left, object.top);
  //   const vectorRasterDpiRatio = PATTERN_IMAGE_DPI / this.sharedGraphicalTakeoffFacade.dpi();

  //   const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
  //   const is90DegreesRotation = Calculate.is90DegreesRotation(img.angle);
  //   // transpose width and height for 90 degrees rotation
  //   const width = is90DegreesRotation ? object.height : object.width;
  //   const height = is90DegreesRotation ? object.width : object.height;

  //   const patternWidth = width * vectorRasterDpiRatio;
  //   const patternHeight = height * vectorRasterDpiRatio;

  //   return { patternWidth, patternHeight, patternX: x, patternY: y };
  // }

  // private setSymbolPointContextToDefining(patternSearchArea: PatternSearchArea) {
  //   const drawing = this.drawingsApi.selectedDrawing();
  //   if (!drawing.pngPath) {
  //     return;
  //   }

  //   const supportsPdf = drawing.pdfPath && !drawing.transformMatrix && !drawing.rotation;
  //   this.symbolPointsApi.activeContext.set({
  //     type: SymbolPointContextType.defining,
  //     area: patternSearchArea,
  //     sourcePngUrl: drawing.pngPath,
  //     sourcePdfUrl: supportsPdf ? drawing.pdfPath : undefined,
  //   });
  // }
}
