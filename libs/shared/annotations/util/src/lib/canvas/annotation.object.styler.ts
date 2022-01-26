import { StyleConstants } from '../config/style-constants';
import { AnnotationsConstants } from '../config/annotation-constants';
import { AnnotationObjectInfo } from './annotation.object.info';
import { Injectable } from '@angular/core';
import { fabric } from 'fabric';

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

    if (objectStyles.isTakeoff) {
      if (!objectStyles.counted) {
        objectStyles.stroke = this.convertHexToRGBA(objectStyles.stroke, 0.01);
        objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.circleOpacity);
      } else if (!objectStyles.linked) {
        objectStyles.stroke = this.convertHexToRGBA(objectStyles.stroke, StyleConstants.STYLE_OPTIONS.unlinkedOpacity);
        objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.unlinkedOpacity);
      }
    } else if (obj.groupType.toLowerCase().includes(AnnotationsConstants.GROUP_TYPE.highlighter)) {
      objectStyles.strokeDashArray = null;
      if (obj.type === 'circle') {
        objectStyles.fill = objectStyles.stroke;
      } else {
        objectStyles.fill = null;
      }
    } else if (
      (obj.type === 'circle' && obj.groupType !== 'arrow') ||
      obj.type === 'rectangleWorkspace' ||
      obj.type === 'polygonWorkspace' ||
      obj.type === 'rect' ||
      obj.type === 'polygon' ||
      obj.groupType === AnnotationsConstants.GROUP_TYPE.searchBox
    ) {
      objectStyles.fill = this.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.fillOpacity);
    }

    obj.set({
      stroke: obj.type === 'amorphousVertex' ? objectStyles.vertexStroke : objectStyles.stroke,
      fill: objectStyles.fill,
      strokeDashArray: objectStyles.strokeDashArray,
    });
  }

  private readObjectStyles(obj) {
    const objectStyles: any = {};

    objectStyles.fill = obj.baseFill || obj.fill || this.DEFAULT_COLOR;

    objectStyles.stroke = obj.baseStroke || obj.stroke || this.DEFAULT_COLOR;
    objectStyles.vertexStroke = obj.baseVertexStroke || objectStyles.stroke;
    objectStyles.strokeDashArray = obj.baseStrokeDashArray || obj.strokeDashArray || null;
    if (obj.type === 'circle') {
      objectStyles.stroke = objectStyles.vertexStroke;
      if (obj.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine || obj.radius < 15) {
        objectStyles.strokeDashArray = null;
      }
    }

    objectStyles.linked = Boolean(obj.takeoffId);
    objectStyles.counted = obj.counted;
    objectStyles.isTakeoff = this.annotationObjectInfo.isTakeoffType(obj);

    return objectStyles;
  }
}
