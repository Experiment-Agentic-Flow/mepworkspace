import {Component, OnInit, Input, OnChanges, Output, EventEmitter} from '@angular/core';
import { ToolsService } from '../../services/tools.service';
import { StyleProperties, TakeoffProperties, TextProperties, CanvasObject } from '@hcworkspace/data-models/estimate-models';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { COMMAND } from '@hcworkspace/shared/canvas-framework/model';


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

  constructor(private annotationObjectInfo: AnnotationObjectInfo, private toolsService: ToolsService) {}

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

    if (this.toolsService.getStyleEditableObjectTypes().includes(object.groupType)) {
      this.styleProperties = this.readStyleProperties(object);
      this.showStyleEditor = true;
      this.editStyle = true;
    }

    if (this.annotationObjectInfo.isTakeoffType(object)) {
      this.takeoffProperties = this.readTakeoffProperties(object);
      this.showTakeoffEditor = true;
      this.editStyle ? this.editTakeoff = false : this.editTakeoff = true;
    }

    if (this.toolsService.getTextEditableObjectTypes().includes(object.groupType)) {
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
      radius: object.radius,
      pointText: object.pointText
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
      isIsometric: object.isIsometric,
      pointText: object.pointText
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
