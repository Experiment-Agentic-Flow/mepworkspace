import {
  AnnotationObjectStyler,
  AnnotationsConstants,
  ObjectUtils,
  StyleConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceTool from './workspace';

/**
 * Rectangle Workspace Tool:
 * Draws a simple transparent rectangle with optional label and scale.
 * Its primary purpose is to create an area on the canvas that might have a different scale than the rest of the drawing.
 */
export default class RectangleWorkspaceTool extends WorkspaceTool {
  private mouseStartCoord: { x: number; y: number };
  private mouseState: 'up' | 'down';
  private rectangle: fabric.RectangleWorkspace;
  private runStarted = false;

  constructor(private annotationObjectStyler: AnnotationObjectStyler, protected utilities: Utilities) {
    super(utilities);
  }

  onMouseDown(event) {
    if (!this.runStarted) {
      this.mouseState = 'down';

      this.options.groupId = ObjectUtils.generateGuid();
      this.options.fill = this.annotationObjectStyler.convertHexToRGBA(
        ActiveTool.properties.baseFill,
        StyleConstants.STYLE_OPTIONS.fillOpacity
      );

      this.mouseStartCoord = this.canvas.getPointer(event.e);

      this.rectangle = ObjectFactory.buildRectangleWorkspace(
        this.options,
        this.mouseStartCoord.y,
        this.mouseStartCoord.x
      );

      this.canvas.add(this.rectangle);

      this.runStarted = true;
    }
  }

  onMouseUp() {
    if (this.runStarted) {
      this.mouseState = 'up';

      if (!this.rectangle.isValidSize()) {
        this.canvas.remove(this.rectangle);
        this.canvas.requestRenderAll();

        this.resetRun();
      } else {
        this.rectangle.detailScale = Config.DRAWINGSCALE;
        this.rectangle.setCoords();

        this.endWorkspaceRun(this.rectangle);
      }
    }
  }

  onMouseMove(event) {
    if (this.mouseState === 'down') {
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

      Calculate.setRectangleDimensions(this.rectangle, Math.abs(width), Math.abs(height));
      this.rectangle.set({ left, top });

      this.canvas.requestRenderAll();
    }
  }

  private resetRun() {
    this.mouseState = 'up';
    this.rectangle = null;
    this.runStarted = false;
  }

  protected resetToolState() {
    this.resetRun();
    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
      label: 'Workspace',
      fontSize: '20',
    };
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.rectangleWorkspace;
  }
}
