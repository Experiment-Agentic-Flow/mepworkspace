import { CalibrationKnownLength, ManualAlignStep } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';
import { AnnotationCanvas } from 'fabric/fabric-impl';
import Calculate from '../core/calculate';
import { PositionSettings } from '../extensions/fabric.extensions.annotation-canvas';

export default class ActiveCanvas {
  static backgroundCanvas: AnnotationCanvas;
  static canvas: AnnotationCanvas;
  static foregroundCanvas: AnnotationCanvas;

  static setPosition(settings: PositionSettings) {
    ActiveCanvas.backgroundCanvas.setPosition(settings);
    ActiveCanvas.canvas.requestSetPosition(settings);
    ActiveCanvas.foregroundCanvas.setPosition(settings);
  }

  private static setPositionFromBackground() {
    const vpt = ActiveCanvas.backgroundCanvas.viewportTransform;
    const backgroundPosition: PositionSettings = {
      scale: vpt[0],
      x: vpt[4],
      y: vpt[5],
    };
    ActiveCanvas.canvas.requestSetPosition(backgroundPosition);
    ActiveCanvas.foregroundCanvas.setPosition(backgroundPosition);

    ActiveCanvas.requestRenderAll();
  }

  static absolutePan(point: fabric.Point) {
    ActiveCanvas.backgroundCanvas.absolutePan(point);
    ActiveCanvas.setPositionFromBackground();
  }

  static relativePan(point: fabric.Point) {
    ActiveCanvas.backgroundCanvas.relativePan(point);
    ActiveCanvas.setPositionFromBackground();
  }

  static setZoom(zoom: number) {
    ActiveCanvas.backgroundCanvas.setZoom(zoom);
    ActiveCanvas.setPositionFromBackground();
  }

  static zoomToPoint(point: fabric.Point, zoom: number) {
    ActiveCanvas.backgroundCanvas.zoomToPoint(point, zoom);
    ActiveCanvas.setPositionFromBackground();
  }

  static requestRenderAll() {
    ActiveCanvas.backgroundCanvas.requestRenderAll();
    ActiveCanvas.canvas.requestRenderAll();
    ActiveCanvas.foregroundCanvas.requestRenderAll();
  }

  static fitToViewport() {
    const backgroundImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    this.fitImageToViewport(backgroundImage);
  }

  static fitImageToViewport(image, centerDrawing = true, absoluteOffsetX = 0) {
    if (!image) {
      return;
    }

    const viewport = {
      width: ActiveCanvas.backgroundCanvas.getWidth(),
      height: ActiveCanvas.backgroundCanvas.getHeight(),
    };

    // when setting viewport always start with zoom set to 1 otherwise calcViewportBoundaries() will use previous zoom value
    ActiveCanvas.setZoom(1);

    const imgCoordinates = image.calcCoords(true);
    const boundingBox = Calculate.determineBoundingBox(imgCoordinates);

    const zoom = this.determineZoom(boundingBox.height, boundingBox.width, viewport, 1);

    if (centerDrawing) {
      // TODO: remove absoluteOffsetX and zoomedTakeoffListWidth when possible. This is the "audit trail" in old graphical takeoff.
      const zoomedTakeoffListWidth = absoluteOffsetX / zoom;

      const zoomedViewPortWidth = viewport.width / zoom;
      const offsetX = (zoomedViewPortWidth - zoomedTakeoffListWidth - boundingBox.width) / 2 + zoomedTakeoffListWidth;
      const panX = boundingBox.left - offsetX;
      const panY = boundingBox.top;

      const panToLocation = new fabric.Point(panX, panY);

      // move the viewport so that top-left of viewport matches the given canvas coordinates
      ActiveCanvas.absolutePan(panToLocation);
    }

    ActiveCanvas.setZoom(zoom);
  }

  private static determineZoom(height: number, width: number, viewport: any, zoom: number) {
    const isPortrait = height > width;
    if (isPortrait) {
      zoom = viewport.height / height;
    } else {
      zoom = viewport.width / width;
      const newHeight = height * zoom;
      if (newHeight > viewport.height) {
        zoom = viewport.height / height;
      }
    }
    return zoom;
  }

  static locked = false;

  static processEvent = {
    select: true,
    added: true,
    moving: true,
  };

  static readOnly = false;
  static isIsoMode = false;
  static detached = false;
  static detachedWindowSelect = false;

  static knownLength? = { value: 0, uom: { isMetric: false } } as CalibrationKnownLength;

  static drawingId: string;
  static drawingName: string;

  static jobId: string;
  static jobName: string;
  static subJobId: string;
  static industry: string;
  static activeIndustry: string;

  static activeLayer: string;
  static layer: string;
  static layerId: string;
  static activeLayerId: string;

  static canvasLock: any;

  static annotationVersion: number = 1;
  static canvasVersion: number = 1;

  static calibratingScale = false;
  static adderValue = 0;
  static isInAdderMode = false;
  static isElevationMode = false;

  static manualAlignStep: ManualAlignStep = null;

  static groupMode = true;
  static nextLinkedView: any = null;
  static activeSelectionGroupId: string;

  static stickyNoteText: string;

  // TODO convert these to use the decorations class
  // TEMPORARY until ts refactor is complete.
  static line1Text = new fabric.Text('', {
    fontSize: 14,
    fontStyle: 'bold' as any,
    padding: 5,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static polygonAreaText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static polygonLengthText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static circleLengthText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });
  static circleAreaText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });

  static rectangleLengthText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });
  static rectangleAreaText = new fabric.Text('', {
    fontSize: 16,
    fontStyle: 'bold' as any,
    padding: 6,
    backgroundColor: '#ffffff',
    selectable: false,
  });
}
