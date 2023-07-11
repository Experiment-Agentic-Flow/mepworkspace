import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { FabricNoteAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { IEvent } from 'fabric/fabric-impl';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import { ObjectFactory } from '../core/object-factory';
import { AnnotationTool } from './tool.annotation';

export class NoteAnnotationTool extends AnnotationTool {
  private note: FabricNoteAnnotation;
  private mouseStartCoord: any;

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.stickyNote,
    };
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool && ActiveTool.tool.name === AnnotationGroupType.stickyNote;
  }

  onMouseDown(ev: IEvent<Event>): void {
    this.mouseStartCoord = this.canvas.getPointer(ev.e);
    this.options.groupId = ObjectUtils.generateGuid();
    this.note = ObjectFactory.buildStickyNote(this.options, this.mouseStartCoord.y, this.mouseStartCoord.x, 300, 500);
    this.note.setCoords();
    this.canvas.add(this.note);
  }

  onMouseUp(): void {
    if (!this.note) {
      return;
    }
    this.note.setCoords();

    this.canvas.fire(Constants.EVENTS.newObjectAdded, this.note);
    this.resetToolState();
    this.note.canvas?.setActiveObject(this.note);
    this.note.enterEditing();
    this.note.selectAll();
  }
}
