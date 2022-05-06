import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import { MODES } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import { DecorationSpecialTypes } from '../models/decoration-special-types';
import { AnnotationTool } from './tool.annotation';

/** LinkedView Tool
 *  Creates a link between annotations on the same or different drawings
 *
 *  canvas.manager.js init calls bindToolLinkedView
 *  set ActiveTool.tool.name = 'linkedView' to activate
 *  This tool creates a hover status for the link point that is captured in the events.cursor.js handler
 *
 *  Callbacks:
 *            CANVAS_CALLBACK.linkedViewPointPlaced
 */
export default class LinkedViewTool extends AnnotationTool {
  private currentLinkAnnotations: any[] = [];

  constructor(private dataSerializer: DataSerializer) {
    super();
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
      this.options.ordinal = this.options.ordinal + 1;

      //Always create a new group id
      this.options.groupId = ObjectUtils.generateGuid();

      let pCoords = ActiveCanvas.canvas.getPointer(event.e);
      this.options.left = pCoords.x;
      this.options.top = pCoords.y;

      const svgPath = ActiveTool.tool.pointStyleSVG;

      this.addLink(svgPath, pCoords, true);
    } else {
      this.options = this.resetOptions();
    }
  }

  addLink(svgPath, pCoords: { x: number; y: number }, invokeCallBack) {
    // fabric.loadSVGFromURL(svgPath, (objects) => {
    //   objects.forEach((obj) => (obj.fill = '#009ad9'));
      // this.options.width = 384;
      // this.options.height = 384;
      // this.options.linkedViewPartnerId = linkedViewPartnerId;

      const linkView = ObjectFactory.buildLinkedView(this.options);
      // linkView.scaleToWidth(50);
      // linkView.scaleToHeight(50);

      ActiveCanvas.canvas.add(linkView);
      this.currentLinkAnnotations.push(linkView);

      if (invokeCallBack) {
        CallbackHandler.invoke({
          name: CANVAS_CALLBACK.linkedViewPointPlaced,
          type: 'notify',
          data: {
            linkData: [this.dataSerializer.serializeObject(linkView)],
            viewData: ActiveCanvas.backgroundCanvas.getCanvasPanZoom(),
          },
        });
      }

      ActiveCanvas.canvas.requestRenderAll();
    // });
  }

  resetOptions() {
    return super.resetOptions();
  }

  isActive(): boolean {
    return ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.linkedView;
  }

  cancelRun(args: { isExternal?: boolean }): void {
    this.currentLinkAnnotations.forEach((annotation) => {
      ObjectUtils.destroy(annotation);
    });

    this.canvas.requestRenderAll();
    this.resetToolState();
    this.resetLinkAnnotations();
  }

  endRun() {
    this.resetToolState();
    this.resetLinkAnnotations();
  }

  resetLinkAnnotations() {
    this.currentLinkAnnotations = [];
  }
}
