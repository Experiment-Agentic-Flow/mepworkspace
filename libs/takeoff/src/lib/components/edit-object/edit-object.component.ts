import {Component, OnInit, Input, OnChanges, Output, EventEmitter} from '@angular/core';
import { TakeoffService } from '../../services/takeoff.service';
import { CanvasObject, StyleProperties, TakeoffProperties, TextProperties } from '../../interfaces/canvasObjects';
import { CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY, KEY_BINDING_ACTION } from '../../../../../persist/src/lib/takeoff/models/canvasCommand';
import { ToolsService } from '../../../../../persist/src/lib/takeoff/services/tools.service';

@Component({
  selector: 'mep-edit-object',
  templateUrl: './edit-object.component.html',
  styleUrls: ['./edit-object.component.css']
})
export class EditObjectComponent implements OnInit, OnChanges {
  @Input() selection: any;
  @Input() styles: any;
  @Input() systems: any;
  @Input() takeoffItems: any;

  @Output() propertiesChangedEvent = new EventEmitter<any>();
  updating = false;
  styleProperties: StyleProperties;
  takeoffProperties: TakeoffProperties;
  textProperties: TextProperties;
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

  readStyleProperties(object: CanvasObject): StyleProperties {
    return {
      groupId: object.groupId,
      objectId: object.id,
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

  readTakeoffProperties(object: CanvasObject): TakeoffProperties {
    return {
      targetId: object.id,
      objectId: object.id,
      groupId: object.groupId,
      takeoffId: object.takeoffId,
      takeoffItem: object.takeoffItem === undefined ? {id: '', name: 'none'} : object.takeoffItem,
      counted: object.counted,
      adder: object.adder,
      elevation: object.elevation,
      length: object.length,
      isIsometric: object.isIsometric
    };
  }

  readTextProperties(object: CanvasObject): TextProperties {
    return {
      objectId: object.id,
      groupId: object.groupId,
      text: object.text,
      fontSize: object.fontSize,
      fontFamily: object.fontFamily
    };
  }

  onStyleChanged(styleProperties: StyleProperties) {
    const styleChangeCommand = this.toolsService.buildSimpleCommand(COMMAND.updateObjectStyle, styleProperties);
    this.propertiesChangedEvent.emit(styleChangeCommand);
  }

  onTextChanged(textProperties: TextProperties) {
    const textChangeCommand = this.toolsService.buildSimpleCommand(COMMAND.updateObjectText, textProperties);
    this.propertiesChangedEvent.emit(textChangeCommand);
  }

  onTakeoffChanged(takeoffProperties: TakeoffProperties) {
    const takeoffChangeCommand = this.toolsService.buildSimpleCommand(COMMAND.updateObjectTakeoff, takeoffProperties);
    this.propertiesChangedEvent.emit(takeoffChangeCommand);
  }
}
