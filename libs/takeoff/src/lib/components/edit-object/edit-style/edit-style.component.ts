import { Component, OnInit, Input, Output, EventEmitter, OnDestroy, OnChanges } from '@angular/core';
import { StyleProperties } from '../../../interfaces/canvasObjects';

@Component({
  selector: 'mep-edit-style',
  templateUrl: './edit-style.component.html',
  styleUrls: ['./edit-style.component.css']
})
export class EditStyleComponent implements OnInit, OnDestroy, OnChanges {
  @Input() styleProperties: StyleProperties;
  @Input() styles;
  @Input() systems;
  @Output() styleChanged = new EventEmitter<StyleProperties>();
  editStyle = false;

  constructor() {}

  ngOnInit() {
    if (this.styles === undefined) {
      this.styles = [
        {
          id: '400de83f-92eb-0000-0000-30b259134260',
          name: 'DEFAULT STYLE',
          stroke: '#51b749',
          vertexStroke: '#7ae7bf',
          strokeWidth: 7,
          radius: 10,
          fill: '#51b749',
          linePattern: {
            name: 'solid',
            strokeDashArray: null
          }
        }
      ];
    }
    if (this.systems === undefined) {
      this.systems = [
        {
          id: 'layer1',
          name: 'Default Layer',
          icon: 'fas fa-tint',
          styleId: 'mockWaterStyle1',
          color: '#ff887c'
        }
      ];
    }
  }

  ngOnChanges() {
    // might need to handle changes differently, placeholder for now
  }

  onLayerChanged(event) {
    // someoneDo add undo/redo to style change
    // let previousValue = event.previousValue;
    // let newValue = event.value;
    this.setLayerById(event.value);
  }

  onStyleChanged(event) {
    // someoneDo add undo/redo to style change
    // let previousValue = event.previousValue;
    // let newValue = event.value;
    this.setStyleById(event.value);
  }

  setLayerById(layerId) {
    for (const layer of this.systems) {
      if (layer.id === layerId) {
        this.styleProperties.layerId = layerId;

        if (layer.styleId !== null) {
          this.setStyleById(layer.styleId);
        } else {
          this.applyChanges();
        }

      }
    }
  }

  setStyleById(styleId) {
    for (const style of this.styles) {
      if (style.id === styleId) {
        this.styleProperties.styleId = styleId;
        this.styleProperties.baseStroke = style.stroke;
        this.styleProperties.baseVertexStroke = style.vertexStroke;
        this.styleProperties.baseFill = style.fill;
        this.styleProperties.strokeWidth = style.strokeWidth;
        this.styleProperties.radius = style.radius;
        this.styleProperties.baseStrokeDashArray = style.linePattern.strokeDashArray;
        this.applyChanges();
      }
    }
  }

  applyChanges() {
    this.styleChanged.emit(this.styleProperties);
  }

  ngOnDestroy() {
    this.styleProperties = null;
  }
}
