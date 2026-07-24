import { Injectable } from '@angular/core';
import {
  AnnotationGroupType,
  AnnotationType,
  DEFAULT_POINT_TEXT_BACKGROUND,
  DEFAULT_POINT_TEXT_COLOR,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  Decorated,
  DecorationSpecialTypes,
  FabricDecoration,
  FabricLengthTakeoffCircleAnnotation,
  FabricObject,
  FabricObjectWith,
  MaybeDecorated,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { sortBy } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import Calculate from './calculate';
import { LocalizationUtilities } from './localization-utilities';
import { ObjectUtils } from './utilities.object';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import {
  PointTexts,
  SegmentLengths,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';

@Injectable({
  providedIn: 'root',
})
export default class Decoration {
  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private localizationUtilities: LocalizationUtilities,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
  ) {}

  private _sessionOverrides?: {
    showSegmentLengths?: 'always' | 'whenSelected' | 'never';
    showVerticalLengths?: 'always' | 'whenSelected' | 'never';
  };

  setSessionOverrides(overrides: {
    showSegmentLengths?: 'always' | 'whenSelected' | 'never';
    showVerticalLengths?: 'always' | 'whenSelected' | 'never';
  }) {
    this._sessionOverrides = overrides;
  }

  clearSessionOverrides() {
    this._sessionOverrides = undefined;
  }

  get showSegmentLengths(): 'always' | 'whenSelected' | 'never' {
    if (this._sessionOverrides?.showSegmentLengths !== undefined) {
      return this._sessionOverrides.showSegmentLengths;
    }

    const v = this.sharedUserCompanySettingsApi.canvasSettings().showSegmentLength;
    return v === SegmentLengths.showAlways
      ? 'always'
      : v === SegmentLengths.showWhenSelected
        ? 'whenSelected'
        : 'never';
  }

  get showVerticalLengths(): 'always' | 'whenSelected' | 'never' {
    if (this._sessionOverrides?.showVerticalLengths !== undefined) {
      return this._sessionOverrides.showVerticalLengths;
    }
    const v = this.sharedUserCompanySettingsApi.canvasSettings().showVerticalLength;
    return v === VerticalLengths.showAlways
      ? 'always'
      : v === VerticalLengths.showWhenSelected
        ? 'whenSelected'
        : 'never';
  }

  get showPointText(): 'always' | 'whenSelected' | 'never' {
    if (this.sharedGraphicalTakeoffFacade.isPointTextHidden()) {
      return 'never';
    }
    // The "Show Point Text" toolbar toggle overrides a "Never" user setting so point text can be
    // shown on demand without changing the persisted setting; only the toggle can hide it.
    const v = this.sharedUserCompanySettingsApi.canvasSettings().showPointText;
    return v === PointTexts.showWhenSelected ? 'whenSelected' : 'always';
  }

  static getDefaultOptions() {
    const options: Partial<FabricDecoration> = {
      fontSize: 16,
      fontStyle: 'bold',
      padding: 6,
      backgroundColor: '#ffffff',
      selectable: false,
      specialType: DecorationSpecialTypes.undefined,
      position: 'top',
      offset: 10,
    };
    return options;
  }

  static drawText(text: string, options: Partial<FabricDecoration<fabric.Text>>) {
    const properties: Partial<FabricDecoration> = extend(Decoration.getDefaultOptions(), options);

    properties.specialType = DecorationSpecialTypes.textDecoration;

    const textDecoration = new fabric.Text(text, properties as any);
    return textDecoration as FabricDecoration<fabric.Text>;
  }

  /**
   * @note Initial text value is empty. Calls to `updateDecorations(true)` or `showDecorations(true)` will update the
   * length text value to the decorated object's length.
   */
  drawLengthText() {
    const properties = Decoration.getDefaultOptions();

    const textDecoration = new fabric.LengthDecoration('', properties as any);
    return textDecoration as FabricDecoration<fabric.LengthDecoration>;
  }

  static drawElevationText(value: number, uom: string) {
    const properties: Partial<FabricDecoration> = Decoration.getDefaultOptions();
    properties.specialType = DecorationSpecialTypes.elevationDecoration;
    properties.position = 'top-right';

    const sign = value > 0 ? '+' : '';
    const text = sign + value + uom;

    const textDecoration = new fabric.Text(text, properties as any);
    return textDecoration as FabricDecoration<fabric.Text>;
  }

  static drawAdderText(text: string, options?: any) {
    const properties: Partial<FabricDecoration> = extend(Decoration.getDefaultOptions(), options);

    properties.specialType = DecorationSpecialTypes.adderDecoration;
    properties.position = 'top-right';

    const textDecoration = new fabric.Text(text, properties as any);
    return textDecoration as FabricDecoration<fabric.Text>;
  }

  static drawLink(options: any) {
    const properties: Partial<FabricDecoration> = extend(Decoration.getDefaultOptions(), options);
    properties.specialType = DecorationSpecialTypes.linkDecoration;
    properties.supportHover = true;
    properties.fill = '#FFBE00';
    properties.stroke = '#FFBE00';
    properties.strokeWidth = 2;
    properties.offset = 10;
    properties.originX = 'center';
    properties.originY = 'center';

    const path = `M ${options.position === 'left' ? 31 : 45} 30 L 38 23 L 38 38 z`;
    const pathDecoration = new fabric.Path(path, properties);
    return pathDecoration as FabricDecoration<fabric.Path>;
  }

  static drawCrossPoint(x: number, y: number, radius: number, style: any) {
    // given a point x1, y1
    // draw 2 lines that intersect the point and is bigger than the radius
    const multiplier = 2.5;

    const x1 = x - radius * multiplier;
    const y1 = y + radius * multiplier;
    const x2 = x + radius * multiplier;
    const y2 = y - radius * multiplier;
    const line1 = new fabric.Line([x1, y1, x2, y2], {
      fill: 'rgba(15, 15, 15, 0.77)',
      stroke: 'rgba(15, 15, 15, 0.77)',
      strokeDashArray: style,
      strokeWidth: 2,
      originX: 'center',
      originY: 'center',
      selectable: false,
      locked: true,
      isBehind: false,
      specialType: 'crossPoint',
      position: 'center',
    } as any) as FabricDecoration<fabric.Line>;

    const x3 = x + radius * multiplier;
    const y3 = y + radius * multiplier;
    const x4 = x - radius * multiplier;
    const y4 = y - radius * multiplier;
    const line2 = new fabric.Line([x3, y3, x4, y4], {
      fill: 'rgba(15, 15, 15, 0.77)',
      stroke: 'rgba(15, 15, 15, 0.77)',
      strokeDashArray: style,
      strokeWidth: 2,
      originX: 'center',
      originY: 'center',
      selectable: false,
      locked: true,
      isBehind: false,
      specialType: 'crossPoint',
      position: 'center',
    } as any) as FabricDecoration<fabric.Line>;

    return { line1, line2 };
  }

  attach<T extends FabricObject & MaybeDecorated>(
    objToDecorate: T,
    decoration: FabricDecoration,
    persist = false,
    uoM?: string
  ): asserts objToDecorate is T & Decorated {
    const _this = this;

    const objDecorated = objToDecorate as T & Decorated;
    objDecorated.decorations ||= [];
    objDecorated.persistDecorations = persist;

    decoration.isVisible = false;
    decoration.persist = persist;
    objDecorated.decorations.push(decoration);

    objDecorated.updateDecorations ||= (updateText?: boolean) => {
      objDecorated.decorations.forEach((decoration: any) => {
        const objWithDecorations = objDecorated as FabricObjectWith<'decorations'>;
        const point = this.getDecorationBindingPoint(objWithDecorations, decoration);
        const text = updateText ? this.updateDecorationText(objWithDecorations, decoration, uoM) : decoration.text;

        decoration.set({ left: point.x, top: point.y, text });
      });
    };

    objDecorated.showDecorations ||= (show: boolean, flattenCrossPoints?: boolean) => {
      const isDimensionLine =
        objDecorated.type === AnnotationType.line &&
        'groupType' in objDecorated &&
        objDecorated.groupType === AnnotationGroupType.dimension;

      objDecorated.decorations.forEach((decoration) => {
        let showDecoration = show;
        if (!objDecorated.visible) {
          //if object is not visible we really shouldnt be showing the decoration
          showDecoration = false;
        } else if (
          decoration.persist &&
          this.showVerticalLengths === 'always' &&
          [DecorationSpecialTypes.adderDecoration, DecorationSpecialTypes.elevationDecoration].includes(
            decoration.specialType
          )
        ) {
          showDecoration = true;
        } else if (
          decoration.persist &&
          this.showPointText === 'always' &&
          decoration.specialType === DecorationSpecialTypes.textDecoration
        ) {
          showDecoration = true;
        } else if (
          decoration.persist &&
          decoration.specialType === DecorationSpecialTypes.lengthDecoration
        ) {
          showDecoration = isDimensionLine || this.showSegmentLengths === 'always';
        } else if (decoration.persist && decoration.specialType === DecorationSpecialTypes.linkDecoration) {
          showDecoration = true;
        }

        if (showDecoration) {
          _showDecoration(decoration);
        } else {
          _hideDecoration(decoration);
        }
      });

      if (show) {
        objDecorated.updateDecorations(true);
      }

      delete objDecorated.visibleDecorations; // reset the value for visibleDecorations

      function _showDecoration(decoration) {
        if (decoration.isVisible) {
          //do nothing
          return;
        }

        const canShowDecoration =
          decoration.persist ||
          ('counted' in objDecorated && objDecorated.counted) ||
          ('adder' in objDecorated && objDecorated.adder > 0) ||
          ('elevation' in objDecorated && objDecorated.elevation > 0);
        if (canShowDecoration) {
          let visible = true;
          if (
            decoration.specialType === DecorationSpecialTypes.adderDecoration ||
            decoration.specialType === DecorationSpecialTypes.elevationDecoration
          ) {
            visible =
              _this.showVerticalLengths !== 'never' &&
              Boolean(_this.showVerticalLengths === 'always' || objDecorated.visibleDecorations);
          } else if (decoration.specialType === DecorationSpecialTypes.textDecoration) {
            visible =
              _this.showPointText === 'always' ||
              (_this.showPointText === 'whenSelected' && Boolean(objDecorated.visibleDecorations));
          } else if (decoration.specialType === DecorationSpecialTypes.lengthDecoration) {
              visible = isDimensionLine
                ? true
                : (_this.showSegmentLengths !== 'never') &&
                Boolean(_this.showSegmentLengths === 'always' || objDecorated.visibleDecorations);
          }

          decoration.visible = decoration.isVisible = visible;
          decoration.hidden = !visible;

          if (decoration.visible) {
            const canvas = objDecorated.canvas || ActiveCanvas.canvas;
            canvas.add(decoration);
          }

          if (flattenCrossPoints && decoration.specialType === DecorationSpecialTypes.crossPoint) {
            decoration.sendToBack();
          }
        }
      }

      function _hideDecoration(decoration) {
        if (decoration.specialType === DecorationSpecialTypes.crossPoint) {
          // cannot hide cross point
          return;
        }

        decoration.isVisible = decoration.visible = false;
        ObjectUtils.remove(decoration);
      }
    };

    objDecorated.removeDecorations ||= () => {
      objDecorated.decorations.forEach((decoration) => {
        ObjectUtils.remove(decoration);
      });
      objDecorated.decorations.length = 0;
    };
  }

  //update object decoration according to type,
  updateDecorationText(object: FabricObjectWith<'decorations'>, decoration: FabricDecoration, uoM?: string) {
    let text: string;
    switch (decoration.specialType) {
      case DecorationSpecialTypes.lengthDecoration: {
        const objectLengthFormatted: string = this.localizationUtilities.localizeNumber(object.length, uoM);
        // update to current object length
        text = objectLengthFormatted;
        break;
      }
      case DecorationSpecialTypes.areaDecoration: {
        const objectAreaFormatted: string = this.localizationUtilities.localizeNumber(
          (object as FabricObjectWith<'area'>).area,
          uoM
        );
        // update to current object area
        text = objectAreaFormatted;
        break;
      }
      case DecorationSpecialTypes.adderDecoration: {
        const objectAdderFormatted: string = this.localizationUtilities.localizeNumber(
          (object as FabricObjectWith<'adder'>).adder,
          uoM
        );
        // update to current object elevation
        text = objectAdderFormatted;
        break;
      }
      case DecorationSpecialTypes.elevationDecoration:
      case DecorationSpecialTypes.textDecoration:
      case DecorationSpecialTypes.linkDecoration:
      default: {
        //doesn't change
        text = decoration.text;
        break;
      }
    }
    return text;
  }

  /**
   * @returns the location to bind the decoration based on object type and decoration.position
   */
  getDecorationBindingPoint(object: FabricObjectWith<'decorations'>, decoration: FabricDecoration) {
    let point: { x: number; y: number };
    switch (object.type) {
      case AnnotationType.line: {
        point = Calculate.getLineCenterPoint(object.x1, object.y1, object.x2, object.y2);
        break;
      }
      case AnnotationType.circle:
      default: {
        point = Calculate.getCircleOffsetPoint(
          object.left,
          object.top,
          ('radius' in object && object.radius) || undefined,
          decoration.offset,
          decoration.position
        );
        break;
      }
    }

    const offset = this.annotationObjectInfo.getAbsoluteCoordsOffset(object);
    point.x += offset.left;
    point.y += offset.top;

    return point;
  }

  bindObjectDecorations(objects: FabricObject[], scale: Scale) {
    objects.forEach((obj) => {
      if ('decorations' in obj && obj.decorations && obj.decorations.length > 0) {
        obj.removeDecorations();
      }
    });

    objects = sortBy(objects, ['groupId', 'ordinal']);
    let currentElevation = 0;
    let currentGroupId = '';

    objects.forEach((obj) => {
      if ('groupId' in obj && currentGroupId !== obj.groupId) {
        currentGroupId = obj.groupId;
        currentElevation = 0;
      }

      if ('elevation' in obj && obj.elevation && obj.type === AnnotationType.circle && !obj.hidden) {
        // bind elevation indicator, x goes on point prior to change, number label goes on change point
        this.bindElevationIndicator(currentElevation, obj, scale);
        currentElevation = obj.elevation;
      }

      this.bindDecoration(obj, scale.drawingUoM.abbreviation);

      if (obj.type === AnnotationType.line) {
        obj.sendBackwards();
      }
    });
  }

  bindObjectDecorationsForExport(
    objects: FabricObject[],
    scale: Scale,
    overrides: {
      showSegmentLengths?: 'always' | 'never';
      showVerticalLengths?: 'always' | 'whenSelected';
    }
  ) {
    this.setSessionOverrides(overrides);
    try {
      this.bindObjectDecorations(objects, scale);
    } finally {
      this.clearSessionOverrides();
    }
  }

  private bindElevationIndicator(previousElevation: number, obj: FabricLengthTakeoffCircleAnnotation, scale: Scale) {
    if (this.showVerticalLengths === 'never') {
      return;
    }

    const elevationChanged = obj.elevation !== previousElevation;
    if (!elevationChanged) {
      return;
    }

    if (obj.ordinal !== 1) {
      const indicatorStyle =
        previousElevation < obj.elevation ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
      const crossPoint = Decoration.drawCrossPoint(obj.left, obj.top, obj.radius, indicatorStyle);
      this.attach(obj, crossPoint.line1, true);
      this.attach(obj, crossPoint.line2, true);
    }

    const elevationText = Decoration.drawElevationText(obj.elevation, scale.drawingUoM.abbreviation);
    this.attach(obj, elevationText, true);

    obj.showDecorations(true, false);
  }

  private bindDecoration(obj: FabricObject, uoM?: string) {
    if (obj.type === AnnotationType.circle) {
      if ('adder' in obj && obj.adder > 0) {
        const adderText = Decoration.drawAdderText('');
        this.attach(obj, adderText, true, uoM);
        obj.showDecorations(true);
      }

      if ('pointText' in obj && obj.pointText && this.showPointText !== 'never') {
        const pointText = Decoration.drawText(obj.pointText, {
          position:
            ('adder' in obj && obj.adder > 0) || ('elevation' in obj && obj.elevation) ? 'bottom-right' : 'top-right',
          backgroundColor: obj.pointTextBackground || DEFAULT_POINT_TEXT_BACKGROUND,
          fill: obj.pointTextColor || DEFAULT_POINT_TEXT_COLOR,
        });
        this.attach(obj, pointText, this.showPointText === 'always');
        if (this.showPointText === 'always') {
          obj.showDecorations(true);
        }
      }

      if ('multiDrawingLink' in obj && obj.multiDrawingLink && obj.multiDrawingLink.linkRevisionId !== 'PENDING') {
        const position = obj.ordinal === 1 ? 'left' : 'right';
        const link = Decoration.drawLink({
          position: position,
          multiDrawingLink: obj.multiDrawingLink,
        });
        this.attach(obj, link, true);
        obj.showDecorations(true);
        // on obj.showDecorations(true) the decoration is added on canvas
        // and now we can set coords for decoration
        link.setCoords();
      }
    } else if (obj.type === AnnotationType.line) {
      if (obj.groupType === AnnotationGroupType.dimension) {
        const lengthText = this.drawLengthText();
        this.attach(obj, lengthText, true, uoM);
        obj.showDecorations(true);
      } else if (
        obj.groupType === AnnotationGroupType.lengthTakeoff &&
        obj.counted &&
        !obj.isIsometric &&
        this.showSegmentLengths !== 'never'
      ) {
        const lengthText = this.drawLengthText();
        this.attach(obj, lengthText, this.showSegmentLengths === 'always', uoM);
        if (this.showSegmentLengths === 'always') {
          obj.showDecorations(true);
        }
      }
    }
  }
}

function extend(a, b) {
  const result: Record<any, any> = { ...a };
  if (b) {
    Object.keys(b).forEach((keyOfB) => {
      const val = b[keyOfB];
      if (val !== undefined) {
        result[keyOfB] = val;
      }
    });
  }
  return result;
}
