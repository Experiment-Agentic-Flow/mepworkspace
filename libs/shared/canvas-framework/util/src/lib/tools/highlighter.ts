import {
  AnnotationObjectStyler,
  AnnotationsConstants,
  ObjectUtils,
  StyleConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import { CancelRunCallBackData } from '../core/callback-invoker';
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

  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private dataSerializer: DataSerializer,
    utilities: Utilities
  ) {
    super(utilities);
  }

  isActive() {
    return super.isActive() && ActiveTool.tool && ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.highlighter;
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

      const toolStroke = ActiveTool.properties.highlighterStroke || ActiveTool.properties.baseStroke;
      const color = this.annotationObjectStyler.convertHexToRGBA(
        toolStroke,
        StyleConstants.STYLE_OPTIONS.highlighterOpacity
      );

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

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.canvas.remove(...this.objectsToSave);

    this.resetToolState();

    this.canvas.requestRenderAll();

    return {
      isExternal: args.isExternal,
    };
  }

  resetToolState() {
    this.objectsToSave.length = 0;

    this.canvas.isDrawingMode = false;

    super.resetToolState();
  }
}
