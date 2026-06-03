import { inject, Injectable } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { fabric } from 'fabric';
import { ColorUtilities } from '../../utils/color-utilities';
import { StyleConstants } from '../config/style-constants';

@Injectable({
  providedIn: 'root',
})
export class AnnotationObjectStyler {
  readonly DEFAULT_COLOR = '#000000';

  private readonly annotationObjectInfo = inject(AnnotationObjectInfo);
  private readonly sharedUserCompanySettingsApi = inject(SharedUserCompanySettingsApi);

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
        AnnotationGroupType.polygonWorkspace,
        AnnotationGroupType.polygon,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.avoidanceArea,
      ].includes(obj.groupType) ||
      [AnnotationType.amorphousVertex, AnnotationType.circle].includes(obj.type) ||
      (obj.groupType === AnnotationGroupType.arrow && obj.type === AnnotationType.triangle)
    ) {
      objectStyles.stroke = objectStyles.vertexStroke;
    }

    if (objectStyles.isTakeoff) {
      if (!objectStyles.counted) {
        objectStyles.stroke = ColorUtilities.convertHexToRGBA(objectStyles.stroke, 0.01);
        objectStyles.fill = ColorUtilities.convertHexToRGBA(
          objectStyles.fill,
          StyleConstants.STYLE_OPTIONS.circleOpacity
        );
      } else if (!objectStyles.linked) {
        const unlinkedOpacity = this.sharedUserCompanySettingsApi.canvasSettings().unlinkedTakeoffOpacity / 100;
        objectStyles.stroke = ColorUtilities.convertHexToRGBA(objectStyles.stroke, unlinkedOpacity);
        objectStyles.fill = ColorUtilities.convertHexToRGBA(objectStyles.fill, unlinkedOpacity);
      }
    } else if (
      obj.groupType === AnnotationGroupType.freehandHighlighter ||
      obj.groupType === AnnotationGroupType.lineHighlighter ||
      obj.groupType === AnnotationGroupType.pen
    ) {
      objectStyles.strokeDashArray = null;
      if (obj.type === AnnotationType.circle) {
        objectStyles.fill = objectStyles.stroke;
      } else {
        objectStyles.fill = null;
      }
    } else if (obj.groupType === MiscFabricGroupType.selectionRectangle) {
      objectStyles.fill = StyleConstants.SELECTION_RECTANGLE_STYLE.fill;
      objectStyles.stroke = StyleConstants.SELECTION_RECTANGLE_STYLE.stroke;
      objectStyles.strokeDashArray = StyleConstants.SELECTION_RECTANGLE_STYLE.strokeDashArray;
    } else if (obj.groupType === AnnotationGroupType.pathway) {
      //don't change the fill for circles
    } else if (
      (obj.type === AnnotationType.circle && obj.groupType !== AnnotationGroupType.arrow) ||
      obj.type === AnnotationType.rectangularWorkspace ||
      obj.type === AnnotationType.polygonWorkspace ||
      obj.type === AnnotationType.rectangle ||
      obj.type === AnnotationType.polygon ||
      obj.type === AnnotationType.avoidanceArea ||
      obj.groupType === MiscFabricGroupType.patternSearchBox
    ) {
      objectStyles.fill = ColorUtilities.convertHexToRGBA(objectStyles.fill, StyleConstants.STYLE_OPTIONS.fillOpacity);
    }

    obj.set({
      stroke: objectStyles.stroke,
      fill: objectStyles.fill,
      strokeDashArray: objectStyles.strokeDashArray,
    });

    if (obj.groupType === AnnotationGroupType.note) {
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
    if (obj.type === AnnotationType.circle) {
      if (obj.groupType === AnnotationGroupType.lengthTakeoff || obj.radius < 15) {
        objectStyles.strokeDashArray = null;
      }
    }

    objectStyles.linked = Boolean(obj.takeoffId);
    objectStyles.counted = obj.counted;
    objectStyles.isTakeoff = this.annotationObjectInfo.isTakeoffType(obj);

    return objectStyles;
  }
}
