import {
  AnnotationGroupType,
  AnnotationType,
  DimensionVertexAnnotation,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';
import { DecorationSpecialTypes } from './common/fabric.common-decoration-props';
import { FabricObject, FabricObjectWith } from './fabric.object';
import { MiscFabricType } from './fabric.type';

export type PositionSettings = {
  scale: number;
  x: number;
  y: number;
};

declare global {
  namespace fabric {
    /**
     * Indicate whether this filtering backend is supported by the user's browser.
     * @param tileSize check if the tileSize is supported
     * @returns Whether the user's browser supports WebGL.
     */
    export function isWebglSupported(tileSize: number): boolean;
    interface Object {
      callSuper<T extends keyof this>(methodName: T, ...params: any[]);
      calcACoords(): {
        tl: fabric.Point;
        tr: fabric.Point;
        bl: fabric.Point;
        br: fabric.Point;
      };
      /**
       * Resizes an object that has been scaled (e.g. by manipulating the handles), setting scale to 1 and
       * recalculating bounding box where necessary
       */
      resizeToScale(): void;
      _requestRerender(): void;
      _containsCenterOfCanvas(pointTL: fabric.Point, pointBR: fabric.Point, calculate?: boolean): boolean;
      /**
       * The last pointer position where the context menu was opened (undefined if never opened).
       */
      lastContextMenuPointer?: { x: number; y: number };
    }
    interface IUtilAnimation {
      cancelAnimFrame(animFrameId);
      requestAnimFrame(callback: FrameRequestCallback): number;
    }
    interface Image {
      calcACoords(): {
        tl: fabric.Point;
        tr: fabric.Point;
        bl: fabric.Point;
        br: fabric.Point;
      };
      filters: IAllFilters;
    }
    interface IAllFilters {
      RemoveColor: {
        new (options?: {
          /** @default 30 */
          threshold?: number | undefined;
          /** @default 20 */
          distance?: number | undefined;
        });
      };
      push(filter);
      splice(start, length);
      length: number;
    }

    interface Rect {
      isValidSize(): boolean;
    }

    export class LinkedView extends fabric.Circle {
      readonly type: AnnotationType.linkedView;
      readonly groupType: AnnotationGroupType.linkedView;
      linkedView?: {
        linkedViewUseRadius: boolean;
      };
    }

    export type IPolygonWorkspaceOptions = IPolylineOptions & {
      label?: string;
      fontSize?: number;
      fontFamily?: string;
      fontWeight?: string;
    };

    export class PolygonWorkspace extends fabric.Polygon {
      type: AnnotationType.polygonWorkspace;
      groupType: AnnotationGroupType.polygonWorkspace;
      detailScale: WorkspaceDetailScale;
      label: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
      constructor(points: { x: number; y: number }[], options?: IPolygonWorkspaceOptions);
    }

    export class MepCanvas extends fabric.Canvas {
      constructor(canvasId: string, canvasOptions?: ICanvasOptions);
      isUpdatingRenderAllCache: number;
      positionSettings: PositionSettings;
      allCache: {
        dirty: boolean;
        x: number;
        y: number;
        scale: number;
        imageData: ImageData;
      };
      contextContainer: CanvasRenderingContext2D;
      isRendering: number;
      _skipTargetFind: boolean;
      initialize(this: MepCanvas, canvasId: string, canvasOptions?: ICanvasOptions);
      /**
       * Function used to search inside objects an object that contains pointer in bounding
       * box or that contains pointerOnCanvas when painted.
       * @param possibleTarget objects to look into
       * @param pointer x,y object of point coordinates we want to check.
       * @return true if target contains pointer, false otherwise
       */
      searchPossibleTarget(this: MepCanvas, possibleTarget: fabric.Object, pointer: { x: number; y: number }): boolean;
      cancelRequestedRender(this: MepCanvas, force?: boolean);
      /**
       * Updates canvas' viewport transform with given zoom value and absolute pan coords.
       * @param absolutePanX x coord to move to
       * @param absolutePanY y coord to move to
       * @param zoomValue value to zoom to (less than 1 zooms out)
       * @note This is possibly an expensive call: setting the viewport transform will update coordinates for all canvas objects.
       */
      setCanvasPanZoom(this: MepCanvas, absolutePanX: number, absolutePanY: number, zoomValue: number);
      getCanvasPanZoom(this: MepCanvas): {
        zoomValue: number;
        absolutePanX: number;
        absolutePanY: number;
      };
      buildAllCache(this: MepCanvas);
      renderAllFromCache(this: MepCanvas);
      requestRenderAllFromCache(this: MepCanvas);
      requestSetPosition(this: MepCanvas, settings: PositionSettings);
      requestUpdatePanZoomAndRenderAllCache(this: MepCanvas);
      setPosition(this: MepCanvas, settings: PositionSettings);
      _shouldClearSelection(this: MepCanvas, e: Event, target: fabric.Object);
      callSuper(method: string);
      callSuper(method: string, e: Event, target: fabric.Object);
      _isSelectionKeyPressed(e: Event);
      cancelSelection(this: MepCanvas);

      // For the methods below we override the types to use FabricObject
      add(...object: FabricObject[]): this;
      getObjects<T extends FabricObject['type']>(type?: T): FabricObjectWith<'type', T>[];
      getActiveObject(): FabricObject;
      getActiveObjects(): FabricObject[];
      forEachObject(callback: (element: FabricObject, index: number, array: Object[]) => void, context?: any): this;
    }

    export interface IAmorphousVertexOptions extends IObjectOptions {
      lineEnding: DimensionVertexAnnotation['lineEnding'];
    }

    export class AmorphousVertex extends fabric.Object {
      readonly type: AnnotationType.amorphousVertex;
      lineEnding: DimensionVertexAnnotation['lineEnding'];
      static fromObject(object: any, callback?: any, forceAsync?: any): AmorphousVertex;
      constructor(options?: IAmorphousVertexOptions);
      initialize(this: AmorphousVertex, options?: IObjectOptions): AmorphousVertex;
    }

    export interface IConnectImageOptions extends IImageOptions {
      connectFileId?: string;
    }

    export class ConnectImage extends fabric.Image {
      readonly type: AnnotationType.connectImage;
      readonly groupType: AnnotationGroupType.image;
      connectFileId: string;
      _hasNoImage: boolean;
      static fromObject(object: any, callback?: any, forceAsync?: any): ConnectImage;
      constructor(options?: IConnectImageOptions);
      initialize(this: fabric.ConnectImage, options: IConnectImageOptions): fabric.ConnectImage;
    }

    export class StickyNote extends fabric.Textbox {
      // @ts-ignore Property 'type' in type 'StickyNote' is not assignable to the same property in base type 'Textbox'.
      readonly type: AnnotationType.note;
      readonly groupType: AnnotationGroupType.note;
      constructor(options?: ITextboxOptions);
      initialize(this: StickyNote, options?: ITextboxOptions): StickyNote;
      calcTextWidth(this: StickyNote): number;
      resizeToTextWidth(this: StickyNote): void;
    }

    export type IRectangleWorkspaceOptions = IRectOptions & {
      label?: string;
      fontSize?: number;
      fontFamily?: string;
      fontWeight?: string;
    };

    export class RectangleWorkspace extends fabric.Rect {
      type: AnnotationType.rectangularWorkspace;
      groupType: AnnotationGroupType.rectangularWorkspace;
      constructor(options?: IRectangleWorkspaceOptions);
      detailScale: WorkspaceDetailScale;
      label: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
    }

    export class LengthDecoration extends fabric.Text {
      specialType: DecorationSpecialTypes.lengthDecoration;
      calculateFontSizeBasedOnCanvasZoom(zoom: number, maxFontSize: number): number;
      constructor(text: string, options?: TextOptions);
    }

    export class PolyVertex extends fabric.Circle {
      readonly type: MiscFabricType.polyVertex;
      constructor(options?: ICircleOptions & { polygon?: any });
      initialize(this: PolyVertex, options?: ICircleOptions & { polygon?: any }): any;
      setPointCoordinates(this: PolyVertex, newLeft: number, newTop: number): void;
      x: number;
      y: number;
      polygon: any;
    }

    interface Image {
      type: MiscFabricType.image | AnnotationType.connectImage;
    }
    interface Text {
      type: MiscFabricType.text;
    }
    interface Group {
      type: MiscFabricType.group;
    }
    export class AnnotationOutline extends fabric.Polygon {
      readonly type: MiscFabricType.outline;
      constructor();
      initialize(this: AnnotationOutline, points: any, options?: IPolylineOptions): any;
    }

    export type IAvoidanceAreaOptions = IPolylineOptions & {
      customDescription?: string;
      fontSize?: number;
      fontFamily?: string;
      fontWeight?: string;
    };
    export class AvoidanceArea extends fabric.Polygon {
      type: AnnotationType.avoidanceArea;
      groupType: AnnotationGroupType.avoidanceArea;
      customDescription: string;
      fontSize: number;
      fontFamily: string;
      fontWeight: string;
      constructor(points: { x: number; y: number }[], options?: IAvoidanceAreaOptions);
    }
  }
}
