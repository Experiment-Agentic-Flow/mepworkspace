import { fabric } from 'fabric';
import { AnnotationCanvas } from 'fabric/fabric-impl';
import { CalibrationKnownLength, ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { PositionSettings } from '../extensions/fabric.extensions.annotation-canvas';
import { LinkedViewStep } from '../../../../../annotations/model/src/lib/linked-view-step';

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

  static locked = false;

  static processEvent = {
    select: true,
    added: true,
    moving: true,
  };

  static readOnly = false;
  static isIsoMode = false;
  static polarMode = false;
  static detached = false;

  static knownLength? = { value: 0, uom: { isMetric: false } } as CalibrationKnownLength;
  static uomList: any = null;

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
  static linkedViewStep: LinkedViewStep = LinkedViewStep.notStarted;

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
