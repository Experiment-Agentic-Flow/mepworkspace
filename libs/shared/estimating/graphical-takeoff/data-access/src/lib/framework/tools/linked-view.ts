import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import { MODES } from '../config/constants';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

/** LinkedView Tool
 *  Creates a link between annotations on the same or different drawings
 *
 *  canvas.manager.js init calls bindToolLinkedView
 *  set ActiveTool.tool.name = 'linkedView' to activate
 *  This tool creates a hover status for the link point that is captured in the events.cursor.js handler
 *
 *  Callbacks:
 *            CANVAS_CALLBACK_NAME.linkedViewPointPlaced
 */
export default class LinkedViewTool extends AnnotationTool {
  private currentLinkAnnotations: any[] = [];

  constructor(private dataSerializer: DataSerializer, utilities: Utilities) {
    super(utilities);
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.linkedView,
      ordinal: 0,
      counted: true,
      decorationText: null,
      takeoffId: null,
      pointText: null,
    };
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    if (!ActiveTool.tool.paused) {
      this.addLink(event);
    } else {
      this.options = this.resetOptions();
    }
  }

  addLink(event) {
    this.options.ordinal = this.options.ordinal + 1;

    //Always create a new group id
    this.options.groupId = ObjectUtils.generateGuid();

    const pCoords = ActiveCanvas.canvas.getPointer(event.e);
    this.options.left = pCoords.x;
    this.options.top = pCoords.y;
    const linkedView = ObjectFactory.buildLinkedView(this.options);

    ActiveCanvas.canvas.add(linkedView);
    this.currentLinkAnnotations.push(linkedView);

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.linkedViewPointPlaced,
      type: 'notify',
      data: {
        linkData: [this.dataSerializer.serializeObject(linkedView)],
        viewport: ActiveCanvas.backgroundCanvas.getCanvasPanZoom(),
      },
    });

    ActiveCanvas.canvas.requestRenderAll();
  }

  resetOptions() {
    return super.resetOptions();
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.linkedView;
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.currentLinkAnnotations.forEach((annotation) => {
      ObjectUtils.destroy(annotation);
    });

    this.canvas.requestRenderAll();
    this.resetToolState();
    this.resetLinkAnnotations();

    return { isExternal: args.isExternal };
  }

  endRun() {
    this.resetToolState();
    this.resetLinkAnnotations();
  }

  resetLinkAnnotations() {
    this.currentLinkAnnotations = [];
  }
}
