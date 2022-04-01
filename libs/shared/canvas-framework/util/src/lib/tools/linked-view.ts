import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { ItemsList } from '@ng-select/ng-select/lib/items-list';
import { Canvas } from 'fabric/fabric-impl';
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
import { LinkedViewStep } from '../models/linked-view-step';
import PointGroupTool from './point-group';

/** LinkedView Tool
 *  Creates a link between annotations on the same or different drawings
 *
 *  canvas.manager.js init calls bindToolLinkedView
 *  set ActiveTool.tool.name = 'linkedView' to activate
 *  This tool creates a hover status for the link point that is captured in the events.cursor.js handler
 *
 *  Callbacks:
 *            self.CALLBACK.getCurrentRunCallBack
 *            self.CALLBACK.linkedViewInitialPointPlaced
 *            self.CALLBACK.linkedViewSecondaryPointPlaced
 *            self.CALLBACK.cancelRunCallBack
 *
 */
export default class LinkedViewTool extends PointGroupTool {
  
  private currentStep: LinkedViewStep = LinkedViewStep.notStarted;

  constructor(dataSerializer: DataSerializer, utilities: Utilities, decoration: Decoration) {
    super(dataSerializer, utilities, decoration);
  }


  setCurrentStep(){
    if (!this.currentStep || this.currentStep === LinkedViewStep.notStarted){
      this.currentStep = LinkedViewStep.firstLinkAdded;
    }
    else{
      this.currentStep = LinkedViewStep.secondLinkAdded;
    }
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
      ActiveTool.tool.groupId = this.options.groupId;
    }

    this.setCurrentStep();
    

    this.options.ordinal = this.options.ordinal + 1;

    const currentPoints = ActiveCanvas.canvas.getObjects();
    const pointsForThisStep = currentPoints.filter((point) => point.name === this.currentStep);
   

    if (currentPoints.filter((point) => point.name === this.currentStep).length < 1) {
      let pCoords: { x: number; y: number };

      if (this.objectsToSave.length > 0 && PolarUtils.polarCountEnabled) {
        const previousPoint = this.objectsToSave[this.objectsToSave.length - 1];
        pCoords = PolarUtils.getPointerOrPolarCoords(event.e, previousPoint.left, previousPoint.top);
      } else {
        pCoords = ActiveCanvas.canvas.getPointer(event.e);
      }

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
        
        linkView.name = this.currentStep;

        ActiveCanvas.canvas.add(linkView);
        this.objectsToSave.push(linkView);        
        CallbackHandler.invoke({
          name: CANVAS_CALLBACK.linkedViewPointPlaced,
          type: 'notify',
          data: { linkedViewStep: this.currentStep, viewData: [this.dataSerializer.serializeObject(linkView)] },
        });
       
        ActiveCanvas.canvas.requestRenderAll();
      });
    }
  }

  onKeyDown(event) {}

  isActive(): boolean {
    return ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.linkedView;
  }

  cancelRun(args: { isExternal?: boolean; }): void {
    if (args.isExternal !== null){
      super.cancelRun(args);
    }
  }
}

