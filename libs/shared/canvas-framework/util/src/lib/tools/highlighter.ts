import { AnnotationsConstants, ObjectUtils, StyleConstants } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

/** Highlighter Tool
 *  Freehand highlighting tool, remains active until enter is hit or right click end run
 *
 *  set ActiveTool.tool.name = 'highlighter' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 *
 *  Callbacks:
 *            self.CALLBACK.cancelRunCallBack
 *
 */
export default class HighlighterTool extends AnnotationTool {
  private objectsToSave: any[] = [];

  constructor(private dataSerializer: DataSerializer) {
    super();
  }

  isActive() {
    return ActiveTool.tool && ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.highlighter;
  }

  getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.highlighter,
    };
  }

  onMouseUp() {
    if (this.canvas.isDrawingMode === true) {
      this.canvas.isDrawingMode = false;
    }
  }

  onMouseMove() {
    if (this.canvas.isDrawingMode === false) {
      this.canvas.isDrawingMode = true;

      const toolStroke = ActiveTool.properties.highlighterStroke || ActiveTool.properties.stroke;
      const color = Utilities.convertHexToRGBA(toolStroke, StyleConstants.STYLE_OPTIONS.highlighterOpacity);

      this.canvas.freeDrawingBrush.color = color;

      const width = ActiveTool.properties.strokeWidth < 10 ? 10 : ActiveTool.properties.strokeWidth;
      this.canvas.freeDrawingBrush.width = width;

      this.options.stroke = toolStroke;
      this.options.opacity = StyleConstants.STYLE_OPTIONS.highlighterOpacity;
    }
  }

  onPathCreated(args: { path: fabric.Path }) {
    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    const path = ObjectFactory.buildHighlighterPath(args.path, this.options);
    path.dirty = true;
    this.objectsToSave.push(path);
    ActiveRun.run = this.objectsToSave;
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({ isExternal: false });
    }
  }

  endRun() {
    this.dataSerializer.saveObjects([...this.objectsToSave], {
      isNew: true,
      unCount: false,
      notify: false,
      context: null,
    });

    this.resetToolState();

    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }) {
    this.canvas.remove(...this.objectsToSave);

    this.resetToolState();

    this.canvas.requestRenderAll();

    CallbackHandler.invoke({
      name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
      type: 'notify',
      data: { isExternal: args.isExternal },
    });
  }

  resetToolState() {
    this.objectsToSave.length = 0;

    this.canvas.isDrawingMode = false;

    super.resetToolState();
  }
}
