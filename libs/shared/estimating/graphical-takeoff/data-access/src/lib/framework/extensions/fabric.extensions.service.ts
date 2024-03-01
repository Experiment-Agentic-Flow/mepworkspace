import { Injectable } from '@angular/core';
import { FabricExtensionsLengthDecoration } from './fabric.extension.length-decoration';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';
import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationOutline } from './fabric.extensions.annotation-outline';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';
import { FabricExtensionsConnectImage } from './fabric.extensions.connect-image';
import { FabricExtensionsLinkedView } from './fabric.extensions.linked-view';
import { FabricExtensionsMepCanvas } from './fabric.extensions.mep-canvas';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsPolygonWorkspace } from './fabric.extensions.polygon-workspace';
import { FabricExtensionsRect } from './fabric.extensions.rect';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsService {
  constructor(
    private fabricExtensionsActiveSelection: FabricExtensionsActiveSelection,
    private fabricExtensionsAnnotationOutline: FabricExtensionsAnnotationOutline,
    private fabricExtensionsCircleStyled: FabricExtensionsCircleStyled,
    private fabricExtensionsConnectImage: FabricExtensionsConnectImage,
    private fabricExtensionsLengthDecoration: FabricExtensionsLengthDecoration,
    private fabricExtensionsLinkedView: FabricExtensionsLinkedView,
    private fabricExtensionsMepCanvas: FabricExtensionsMepCanvas,
    private fabricExtensionsRect: FabricExtensionsRect
  ) {}

  initialize() {
    FabricExtensionsAmorphousVertex.initialize();
    FabricExtensionsObject.initialize();
    FabricExtensionsPolygonWorkspace.initialize();
    FabricExtensionsPolyVertex.initialize();
    FabricExtensionsRectangleWorkspace.initialize();
    FabricExtensionsStickyNote.initialize();

    this.fabricExtensionsActiveSelection.initializeExtension();
    this.fabricExtensionsAnnotationOutline.initializeExtension();
    this.fabricExtensionsCircleStyled.initializeExtension();
    this.fabricExtensionsConnectImage.initialize();
    this.fabricExtensionsLengthDecoration.initializeExtension();
    this.fabricExtensionsLinkedView.initialize();
    this.fabricExtensionsMepCanvas.initialize();
    this.fabricExtensionsRect.initializeExtension();
  }
}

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
  }
}
