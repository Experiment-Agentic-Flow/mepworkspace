import { Injectable } from '@angular/core';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';
import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationCanvas } from './fabric.extensions.annotation-canvas';
import { FabricExtensionsAnnotationOutline } from './fabric.extensions.annotation-outline';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';
import { FabricExtensionsLinkedView } from './fabric.extensions.linked-view';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsPolygonWorkspace } from './fabric.extensions.polygon-workspace';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsService {
  constructor(
    private fabricExtensionsActiveSelection: FabricExtensionsActiveSelection,
    private fabricExtensionsAnnotationCanvas: FabricExtensionsAnnotationCanvas,
    private fabricExtensionsCircleStyled: FabricExtensionsCircleStyled,
    private fabricExtensionsLinkedView: FabricExtensionsLinkedView,
    private fabricExtensionsAnnotationOutline: FabricExtensionsAnnotationOutline
  ) {}

  initialize() {
    this.fabricExtensionsActiveSelection.initializeExtension();
    this.fabricExtensionsCircleStyled.initializeExtension();
    this.fabricExtensionsLinkedView.initialize();
    FabricExtensionsAmorphousVertex.initialize();
    this.fabricExtensionsAnnotationCanvas.initialize();
    FabricExtensionsObject.initialize();
    FabricExtensionsPolyVertex.initialize();
    FabricExtensionsRectangleWorkspace.initialize();
    FabricExtensionsPolygonWorkspace.initialize();
    FabricExtensionsStickyNote.initialize();
    this.fabricExtensionsAnnotationOutline.initializeExtension();
  }
}

declare global {
  namespace fabric {
    interface Object {
      callSuper<T extends keyof this>(methodName: T, ...params: any[]);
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
    }
  }
}
