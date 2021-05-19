import { fabric } from 'fabric';
import { Canvas } from 'fabric/fabric-impl';
import { ActiveKeys } from './active-keys';

export default class ActiveCanvas {
  static canvas: Canvas;

  static viewport: any;
  static canvasSettings: any;

  static locked = false;

  static processEvent = {
    select: true,
    added: true,
    moving: true,
  };

  static readOnly = false;
  static selection = true;
  static isIsoMode = false;
  static polarMode = false;
  static isPolarActive() {
    const override = ActiveKeys.keys.active === 'Control';
    return (this.polarMode && !override) || (!this.polarMode && override);
  }
  static contextOpen = false;
  static detached = false;

  static knownLength = { value: 0, uom: { isMetric: false } };
  static uomList: any = null;

  static drawingId: string;
  static drawingName: string;

  static jobId: string;
  static jobName: string;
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
  static adderMode = false;

  static tempObjects = [];

  static groupMode = true;
  static mouseTarget = false; // formally hasTarget active mouse over target
  static nextLinkedView: any = null;
  static activeSelectionGroupId: string;

  static stickyNoteText: string;

  static notifyOnDelete = false;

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
