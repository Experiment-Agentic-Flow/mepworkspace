import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import PointGroupTool from './point-group';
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
  private objectsToSave: any[] = [];
  
  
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
      
      if (!this.options.groupId) {
        this.options.groupId = ObjectUtils.generateGuid();
        ActiveTool.tool.groupId = this.options.groupId;
      } 

      let pCoords = ActiveCanvas.canvas.getPointer(event.e);

      const svgPath = ActiveTool.tool.pointStyleSVG;

      fabric.loadSVGFromURL(svgPath, (objects) => {
        objects[0].set({
          fill: '#009ad9',
        });

        objects[1].set({
          fill: '#009ad9',
        });
        this.options.width = 384;
        this.options.height = 384;
        this.options.locked = true;
        
        const linkView = ObjectFactory.buildPathGroup(this.options, objects, pCoords);
        linkView.scaleToWidth(50);
        linkView.scaleToHeight(50);

        ActiveCanvas.canvas.add(linkView);
        this.objectsToSave.push(linkView);        
        CallbackHandler.invoke({
          name: CANVAS_CALLBACK.linkedViewPointPlaced,
          type: 'notify',
          data: { viewData: [this.dataSerializer.serializeObject(linkView)] },
        });
       
        ActiveCanvas.canvas.requestRenderAll();
      });
    }
    else{
      this.options = this.resetOptions();
    }
  }

  resetOptions() {
    return super.resetOptions();
  }

  onKeyDown(event) {}

  isActive(): boolean {
    return ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.linkedView;
  }

  cancelRun(args: { isExternal?: boolean; }): void {
    if (args.isExternal !== null){
      this.objectsToSave.forEach((annotation, index) => {
        ObjectUtils.destroy(annotation);
      });

      this.canvas.requestRenderAll();
      this.resetToolState();
    }
  }
}

