import { Injectable } from '@angular/core';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';
import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationCanvas } from './fabric.extensions.annotation-canvas';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsAddPoint } from './fabric.extensions.point';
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
    private fabricExtensionsCircleStyled: FabricExtensionsCircleStyled
  ) {}

  initialize() {
    this.fabricExtensionsActiveSelection.initializeExtension();
    this.fabricExtensionsCircleStyled.initializeExtension();
    FabricExtensionsAddPoint.initialize();
    FabricExtensionsAmorphousVertex.initialize();
    this.fabricExtensionsAnnotationCanvas.initialize();
    FabricExtensionsObject.initialize();
    FabricExtensionsPolyVertex.initialize();
    FabricExtensionsRectangleWorkspace.initialize();
    FabricExtensionsPolygonWorkspace.initialize();
    FabricExtensionsStickyNote.initialize();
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
  }
}
