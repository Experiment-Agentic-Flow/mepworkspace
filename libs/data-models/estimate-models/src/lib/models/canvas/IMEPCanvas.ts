import { InjectionToken, ValueProvider } from '@angular/core';
import { Canvas } from 'fabric/fabric-impl';

interface IMEPCanvas {
  clearSelection: () => void;
  init: (options: any) => boolean;
  setViewport: (viewport: any, isListExpanded: boolean, centerDrawing: boolean) => void;
  setActiveRevisionId: (id: string) => void;
  setActiveRevisionName: (name: string) => void;
  setDrawingDPI: (dpi: number) => void;
  setDrawingScale: (scale: any) => void;
  setPosition: (position: any) => void;
  changeMode: (mode: any) => void;
  changeTool: (mode: any) => void;
  drawTestShape: (testShapes: any, backgroundUrl: string) => void;
  setBackgroundImage: (imageUrl: string) => void;
  loadAnnotations: (annotations: any, drawing: any, defaultSelectedId: string) => void;
  loadAnnotationsWithoutRefresh: (annotations: any, defaultSelectedId: string) => void;
  loadDrawing: (drawing: any) => void;
  toggleShadows: (state: boolean) => void;
  setPolarMode: (state: boolean) => void;
  hideAnnotations: () => void;
  showAnnotations: () => void;
  cancelRun: (externalRequest: boolean) => void;
  endRun: (externalRequest: boolean) => void;
  clearAnnotations: () => void;
  rotateDrawing: (drawing: any) => void;
  setRunValid: (valid: boolean) => void;
  /**
   * Exports svg markup of all annotations on canvas.
   * @fires CANVAS_CALLBACK.svgExported
   */
  svgExport: () => void;
  getActiveCanvas: () => Canvas;
  getActiveDrawingScale: () => any;
  bindObjectDecorations: (objectsToBind?: Array<any>) => void;
  saveObjects: (objectsToSave: any[], options:any) => void;
  getLastCanvasPointer: () => any;
}

const MEPCanvas: InjectionToken<IMEPCanvas> = new InjectionToken<IMEPCanvas>('MEPCanvas');
const MEPCanvasProvider: ValueProvider = { provide: MEPCanvas, useValue: window['MEPCanvas'] };

export { IMEPCanvas, MEPCanvas, MEPCanvasProvider };
