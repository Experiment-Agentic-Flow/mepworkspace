import { Component, OnInit, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { CANVAS_INPUT } from '../../models/canvasCommand';
import { CANVAS_OBJECT_GROUP_TYPE } from '../../interfaces/canvasObjects';

@Component({
  selector: 'mep-selected-object-bar',
  templateUrl: './selected-object-bar.component.html',
  styleUrls: ['./selected-object-bar.component.css']
})
export class SelectedObjectBarComponent implements OnInit, OnChanges {
  @Input() position: any;
  @Input() selection: any;
  @Input() display: boolean;
  @Input() activeDrawing: any;
  @Input() styles: any;
  @Input() systems: any;
  @Input() takeoffItems: any;

  @Output() selectedObjectEvent = new EventEmitter<any>();

  displaySmall = true;
  displayFull = false;

  error = '';
  CANVAS_INPUT = CANVAS_INPUT;
  inputType: CANVAS_INPUT = null;

  constructor() {}

  ngOnInit() {}

  ngOnChanges() {
    if (this.selection) {
      this.readObject(this.selection);
    }
  }

 readObject(selection) {
    if (selection.targetObject && selection.targetObject.groupType) {
      this.parseGroup(selection.targetObject.groupType);
    }
  }

 parseGroup(groupType) {
    this.inputType = null;
    this.error = '';
    switch (groupType) {
      case CANVAS_OBJECT_GROUP_TYPE.searchBox:
        this.inputType = CANVAS_INPUT.search;
        break;
      case CANVAS_OBJECT_GROUP_TYPE.connectedLine:
      case CANVAS_OBJECT_GROUP_TYPE.pointGroup:
      case CANVAS_OBJECT_GROUP_TYPE.rectangle:
      case CANVAS_OBJECT_GROUP_TYPE.circle:
      case CANVAS_OBJECT_GROUP_TYPE.polygon:
      case CANVAS_OBJECT_GROUP_TYPE.highlighter:
      case CANVAS_OBJECT_GROUP_TYPE.stickyNote:
      case CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace:
      case CANVAS_OBJECT_GROUP_TYPE.dimensionLine:
      case CANVAS_OBJECT_GROUP_TYPE.arrowLine:
        this.inputType = CANVAS_INPUT.edit;
        break;
      case CANVAS_OBJECT_GROUP_TYPE.calibrationLine:
        this.inputType = CANVAS_INPUT.notSelectable;
        this.display = false;
        break;
      default:
        this.error = 'selected object handler not found';
    }
  }

  onPropertiesChanged(event: any) {
    this.selectedObjectEvent.emit(event);
   // this.display = false;
  }

  onDrawingSearched(event: any) {
    this.selectedObjectEvent.emit(event);
    this.display = false;
  }
}
