import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricNoteAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { IEvent } from 'fabric/fabric-impl';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class NoteAnnotationToolHandler extends CanvasToolHandler {
  private note: FabricNoteAnnotation;
  private mouseStartCoord: any;

  constructor(
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private utilities: Utilities
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.note,
    };
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.note;
  }

  onMouseDown(ev: IEvent<Event>): void {
    this.mouseStartCoord = this.canvas.getPointer(ev.e);
    this.options.groupId = ObjectUtils.generateGuid();
    this.note = this.objectFactory.buildNoteAnnotation(
      this.options,
      this.mouseStartCoord.y,
      this.mouseStartCoord.x,
      300,
      500
    );
    this.note.setCoords();
    this.canvas.add(this.note);
  }

  onMouseUp(): void {
    if (!this.note) {
      return;
    }
    this.note.setCoords();
    this.note.resizeToTextWidth();

    this.utilities.moveToMainCanvas(this.note);
    this.annotationSaveProcessor.saveAnnotationObjects([this.note], {
      isNew: true,
      notify: true,
      context: null,
      actionType: ActionType.createGroup,
    });
    this.resetToolState();
    this.note.canvas?.setActiveObject(this.note);
    this.note.enterEditing();
    this.note.selectAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }
}
