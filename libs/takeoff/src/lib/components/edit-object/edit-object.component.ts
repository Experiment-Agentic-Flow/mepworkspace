import {Component, OnInit, Input, OnChanges, Output, EventEmitter} from '@angular/core';
import { TakeoffService } from '../../services/takeoff.service';
import { CanvasObject } from '../../interfaces/canvasObjects';
import { CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY, KEY_BINDING_ACTION } from '../../interfaces/canvasCommand';
import { ToolsService } from '../../services/tools.service';

@Component({
  selector: 'mep-edit-object',
  templateUrl: './edit-object.component.html',
  styleUrls: ['./edit-object.component.css']
})
export class EditObjectComponent implements OnInit, OnChanges {
  @Input() selection: any;
  @Input() styles: any;
  @Input() layers: any;
  @Input() takeoffItems: any;

  @Output() propertiesChangedEvent = new EventEmitter<any>();
  updating = false;
  styleProperties: any;
  takeoffProperties: any;
  textProperties: any;
  showStyleEditor = false;
  showTextEditor = false;
  showTakeoffEditor = false;
  showVertexEditor = false;
  editStyle = false;
  editTakeoff = false;
  editText = false;

  constructor(private takeoffService: TakeoffService, private toolsService: ToolsService) {}

  ngOnInit() {
    if (this.selection && this.selection.targetObject) {
      this.parseObject(this.selection.targetObject);
    }
  }


  ngOnChanges() {
    if (this.selection && this.selection.targetObject) {
      this.parseObject(this.selection.targetObject);
    }
  }

  parseObject(object: CanvasObject) {
    this.styleProperties = null;
    this.takeoffProperties = null;
    this.textProperties = null;
    this.showStyleEditor = false;
    this.showTextEditor = false;
    this.showTakeoffEditor = false;
    this.showVertexEditor = false;

    if (this.takeoffService.getStyleEditableObjectTypes().includes(object.groupType)) {
      this.styleProperties = this.readStyleProperties(object);
      this.showStyleEditor = true;
      this.editStyle = true;
    }

    if (this.takeoffService.getTakeoffObjectTypes().includes(object.groupType)) {
      this.takeoffProperties = this.readTakeoffProperties(object);
      this.showTakeoffEditor = true;
      this.editStyle ? this.editTakeoff = false : this.editTakeoff = true;
    }

    if (this.takeoffService.getTextEditableObjectTypes().includes(object.groupType)) {
      this.textProperties = this.readTextProperties(object);
      this.showTextEditor = true;
      this.editStyle ? this.editText = false : this.editText = true;
    }
  }

  readStyleProperties(object: CanvasObject) {
    return {
      layerId: object.layerId,
      styleId: object.styleId === null ? '' : object.styleId,
      baseStroke: object.baseStroke,
      baseVertexStroke: object.baseVertexStroke,
      baseFill: object.baseFill,
      baseStrokeDashArray: object.baseStrokeDashArray,
      strokeWidth: object.strokeWidth,
      radius: object.radius
    };
  }

  readTakeoffProperties(object: CanvasObject) {
    return {
      targetId: object.id,
      takeoffId: object.takeoffId,
      takeoffItem: object.takeoffItem === undefined ? {id: '', name: 'none'} : object.takeoffItem,
      counted: object.counted,
      adder: object.adder,
      elevation: object.elevation,
      length: object.length,
      isIsometric: object.isIsometric
    };
  }

  readTextProperties(object: CanvasObject) {
    return {
      text: object.text,
      fontSize: object.fontSize,
      fontFamily: object.fontFamily
    };
  }

  onStyleChanged(styleProperties) {
    styleProperties.groupId = this.selection.targetObject.groupId;
    styleProperties.objectId = this.selection.targetObject.id;

    const styleChangeCommand = this.toolsService.buildSimpleCommand(COMMAND.updateObjectStyle, styleProperties);

    this.propertiesChangedEvent.emit(styleChangeCommand);
  }

  onTextChanged(textProperties) {
    textProperties.groupId = this.selection.targetObject.groupId;
    textProperties.objectId = this.selection.targetObject.id;

    const textChangeCommand = this.toolsService.buildSimpleCommand(COMMAND.updateObjectText, textProperties);

    this.propertiesChangedEvent.emit(textChangeCommand);
  }

  onTakeoffChanged(takeoffProperties) {
    takeoffProperties.groupId = this.selection.targetObject.groupId;
    takeoffProperties.objectId = this.selection.targetObject.id;

    const takeoffChangeCommand = this.toolsService.buildSimpleCommand(COMMAND.updateObjectTakeoff, takeoffProperties);

    this.propertiesChangedEvent.emit(takeoffChangeCommand);
  }
}
