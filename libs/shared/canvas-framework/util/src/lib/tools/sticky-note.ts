import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { IEvent } from 'fabric/fabric-impl';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

/** Sticky Note Tool
 *  Tool that allows the user to enter some notes and change the font and color of said note
 *
 *  canvas.manager.js init calls bindToolStickyNote
 *  set self.tool.name = 'stickyNote' to activate
 *
 *
 */
export default class StickyNoteTool extends AnnotationTool {
  private sticky: fabric.StickyNote;
  private mouseStartCoord: any;

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.stickyNote,
    };
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool && ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.stickyNote;
  }

  onMouseDown(ev: IEvent<Event>): void {
    this.mouseStartCoord = this.canvas.getPointer(ev.e);
    this.options.groupId = ObjectUtils.generateGuid();
    this.sticky = ObjectFactory.buildStickyNote(this.options, this.mouseStartCoord.y, this.mouseStartCoord.x, 300, 500);
    this.sticky.setCoords();
    this.canvas.add(this.sticky);
  }

  onMouseUp(ev: IEvent<Event>): void {
    if (!this.sticky) {
      return;
    }
    this.sticky.setCoords();

    this.canvas.fire(Constants.EVENTS.newObjectAdded, this.sticky);
    this.resetToolState();
    this.sticky.canvas?.setActiveObject(this.sticky);
    this.sticky.enterEditing();
    this.sticky.selectAll();
  }
}
