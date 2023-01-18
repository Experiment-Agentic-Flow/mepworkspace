import { Injectable } from '@angular/core';
import { CANVAS_OBJECT_GROUP_TYPE, CANVAS_OBJECT_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { fabric } from 'fabric';
import { StyleConstants } from '../config/style-constants';
import { AnnotationObjectInfo } from './annotation.object.info';

@Injectable({
  providedIn: 'root',
})
export class AnnotationObjectStyler {
  readonly DEFAULT_COLOR = '#000000';

  constructor(private annotationObjectInfo: AnnotationObjectInfo) {}

  convertHexToRGBA(hex: string, opacity: number) {
    if (hex.length > 7) {
      return hex;
    }

    hex = hex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    return `rgba(${r},${g},${b},${opacity})`;
  }

  createSelectShadow() {
    const options = this.buildShadowOptions(StyleConstants.SELECT_SHADOW);
    return new fabric.Shadow(options);
  }

  createUnlinkedShadow() {
    const options = this.buildShadowOptions(StyleConstants.UNLINKED_SHADOW);
    return new fabric.Shadow(options);
  }

  private buildShadowOptions(options) {
    return {
      color: options.color || 'rgba(0,0,0,0.8)',
      blur: options.blur,
      offsetX: options.offsetX,
      offsetY: options.offsetY,
      affectStroke: options.affectStroke,
    };
  }

  setSpecialStyle(obj: any, options?: { renderShadows?: boolean }) {
    if (!obj || obj.type === 'text' || !obj.groupType) {
      return;
    }

    options = Object.assign(
      {
        renderShadows: false,
      },
      options
    );

    const objectStyles = this.readObjectStyles(obj);

    if (options.renderShadows && objectStyles.isTakeoff && objectStyles.counted && !objectStyles.linked) {
      obj.set('shadow', this.createUnlinkedShadow());
    } else {
      obj.set('shadow', null);
    }

    if (
      [
        CANVAS_OBJECT_GROUP_TYPE.polygonWorkspace,
        CANVAS_OBJECT_GROUP_TYPE.connectedPolygon,
        CANVAS_OBJECT_GROUP_TYPE.rectangle,
        CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace,
        CANVAS_OBJECT_GROUP_TYPE.areaAnnotation,
      ].includes(obj.groupType) ||
      [CANVAS_OBJECT_TYPE.amorphousVertex, CANVAS_OBJECT_TYPE.circle].includes(obj.type) ||
      (obj.groupType === CANVAS_OBJECT_GROUP_TYPE.arrowLine && obj.type === 'triangle')
    ) {
      objectStyles.stroke = objectStyles.vertexStroke;
    }

    if (objectStyles.isTakeoff) {
      if (!objectStyles.counted) {
        objectStyles.stroke = this.convertHexToRGBA(objectStyles.stroke, 0.01);
        objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.circleOpacity);
      } else if (!objectStyles.linked) {
        objectStyles.stroke = this.convertHexToRGBA(objectStyles.stroke, StyleConstants.STYLE_OPTIONS.unlinkedOpacity);
        objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.unlinkedOpacity);
      }
    } else if (obj.groupType.toLowerCase().includes(CANVAS_OBJECT_GROUP_TYPE.highlighter)) {
      objectStyles.strokeDashArray = null;
      if (obj.type === CANVAS_OBJECT_TYPE.circle) {
        objectStyles.fill = objectStyles.stroke;
      } else {
        objectStyles.fill = null;
      }
    } else if (
      (obj.type === CANVAS_OBJECT_TYPE.circle && obj.groupType !== CANVAS_OBJECT_GROUP_TYPE.arrowLine) ||
      obj.type === 'rectangleWorkspace' ||
      obj.type === 'polygonWorkspace' ||
      obj.type === 'rect' ||
      obj.type === 'polygon' ||
      obj.groupType === CANVAS_OBJECT_GROUP_TYPE.searchBox
    ) {
      objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.fillOpacity);
    }

    obj.set({
      stroke: objectStyles.stroke,
      fill: objectStyles.fill,
      strokeDashArray: objectStyles.strokeDashArray,
    });

    if (obj.groupType === CANVAS_OBJECT_GROUP_TYPE.stickyNote) {
      obj.set({
        backgroundColor: objectStyles.fill,
      });
    }
  }

  private readObjectStyles(obj) {
    const objectStyles: any = {};

    objectStyles.fill = obj.baseFill || obj.fill || this.DEFAULT_COLOR;

    objectStyles.stroke = obj.baseStroke || obj.stroke || this.DEFAULT_COLOR;
    objectStyles.vertexStroke = obj.baseVertexStroke || objectStyles.stroke;
    objectStyles.strokeDashArray = obj.baseStrokeDashArray || obj.strokeDashArray || null;
    if (obj.type === CANVAS_OBJECT_TYPE.circle) {
      if (obj.groupType === CANVAS_OBJECT_GROUP_TYPE.connectedLine || obj.radius < 15) {
        objectStyles.strokeDashArray = null;
      }
    }

    objectStyles.linked = Boolean(obj.takeoffId);
    objectStyles.counted = obj.counted;
    objectStyles.isTakeoff = this.annotationObjectInfo.isTakeoffType(obj);

    return objectStyles;
  }
}
