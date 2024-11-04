import { Injectable } from '@angular/core';
import {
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
  FabricObject,
  FabricObjectWith,
  MaybeDecorated,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import $ from 'jquery';
import { sortBy } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import Calculate from './calculate';
import { LocalizationUtilities } from './localization-utilities';
import { ObjectUtils } from './utilities.object';

@Injectable({
  providedIn: 'root',
})
export default class Decoration {
  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private localizationUtilities: LocalizationUtilities
  ) {}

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

  drawLengthText(text: string, options?: any) {
    const properties: Partial<FabricDecoration> = extend(Decoration.getDefaultOptions(), options);

    const textDecoration = new fabric.LengthDecoration(text, properties as any);
    return textDecoration as FabricDecoration<fabric.LengthDecoration>;
  }

  static drawElevationText(value: number, uom: string, options: any) {
    const properties: Partial<FabricDecoration> = extend(Decoration.getDefaultOptions(), options);
    properties.specialType = DecorationSpecialTypes.elevationDecoration;
    properties.position = 'top-right';

    const sign = value > 0 ? '+' : '';
    const text = sign + value + uom;

    const textDecoration = new fabric.Text(text, properties as any);
    return textDecoration as FabricDecoration<fabric.Text>;
  }

  static drawAdderText(text: string, options: any) {
    const properties: Partial<FabricDecoration> = extend(Decoration.getDefaultOptions(), options);

    properties.specialType = DecorationSpecialTypes.adderDecoration;
    properties.position = 'top-right';

    const textDecoration = new fabric.Text(text, properties as any);
    return textDecoration as FabricDecoration<fabric.Text>;
  }

  static drawLink(options: any) {
    // const properties: Partial<FabricDecoration> = $.extend({}, Decoration.getDefaultOptions(), options);
    const properties: Partial<FabricDecoration> = extend(Decoration.getDefaultOptions(), options);
    //const properties: Partial<FabricDecoration> = { ...Decoration.getDefaultOptions(), ...options };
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

  attach<T extends FabricObject & MaybeDecorated>(objToDecorate: T, decoration: FabricDecoration, persist = false) {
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
        const text = updateText ? this.updateDecorationText(objWithDecorations, decoration) : decoration.text;

        decoration.set({ left: point.x, top: point.y, text });
      });
    };

    objDecorated.showDecorations ||= (show: boolean, flattenCrossPoints?: boolean) => {
      objDecorated.decorations.forEach((decoration) => {
        let showDecoration = show;
        if (!objDecorated.visible) {
          //if object is not visible we really shouldnt be showing the decoration
          showDecoration = false;
        } else if (
          decoration.persist &&
          Config.showAdderAndElevation &&
          [DecorationSpecialTypes.adderDecoration, DecorationSpecialTypes.elevationDecoration].includes(
            decoration.specialType
          )
        ) {
          showDecoration = true;
        } else if (
          decoration.persist &&
          Config.showPointText &&
          decoration.specialType === DecorationSpecialTypes.textDecoration
        ) {
          showDecoration = true;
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
            visible = Boolean(Config.showAdderAndElevation || objDecorated.visibleDecorations);
          } else if (decoration.specialType === DecorationSpecialTypes.textDecoration) {
            visible = Boolean(Config.showPointText);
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
  updateDecorationText(object: FabricObjectWith<'decorations'>, decoration: FabricDecoration) {
    let text: string;
    switch (decoration.specialType) {
      case DecorationSpecialTypes.lengthDecoration: {
        const objectLengthFormatted: string = this.localizationUtilities.localizeNumber(object.length);
        // update to current object length
        text = objectLengthFormatted;
        break;
      }
      case DecorationSpecialTypes.areaDecoration: {
        const objectAreaFormatted: string = this.localizationUtilities.localizeNumber(
          (object as FabricObjectWith<'area'>).area
        );
        // update to current object area
        text = objectAreaFormatted;
        break;
      }
      case DecorationSpecialTypes.adderDecoration: {
        const objectAdderFormatted: string = this.localizationUtilities.localizeNumber(
          (object as FabricObjectWith<'adder'>).adder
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

  bindObjectDecorations(objects: Array<any>, scale: Scale) {
    objects = sortBy(objects, ['groupId', 'ordinal']);
    for (const obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== 'line' && objects[obj].decorations && objects[obj].decorations.length > 0)
          objects[obj].removeDecorations();
      }
    }

    objects = sortBy(objects, ['groupId', 'ordinal']);
    let currentElevation = 0;
    let currentGroupId = '';

    objects.forEach((object) => {
      if (currentGroupId !== object.groupId) {
        currentGroupId = object.groupId;
        currentElevation = 0;
      }

      if (object.elevation !== null && object.elevation !== undefined && object.type === 'circle' && !object.hidden) {
        currentElevation = this.bindElevationIndicator(currentElevation, object, scale); //bind elevation indicator, x goes on point prior to change, number label goes on change point
      }

      this.bindDecoration(object, scale);

      if (object.type === 'line') {
        object.sendToBack();
      }
    });
  }

  private bindElevationIndicator(currentElevation: number, object: any, scale: Scale) {
    const elevationChanged = object.elevation !== currentElevation;
    const previousElevation = currentElevation;
    currentElevation = object.elevation;

    if (elevationChanged) {
      const bindInfo = {
        left: 0,
        top: 0,
        radius: 0,
        solidStroke: true,
        bindObj: {} as any,
      };

      bindInfo.left = object.left;
      bindInfo.top = object.top;
      bindInfo.radius = object.radius;
      bindInfo.bindObj = object;

      if (object.ordinal !== 1) {
        const indicatorStyle =
          previousElevation < currentElevation ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
        const crossPoint = Decoration.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
        this.attach(bindInfo.bindObj, crossPoint.line1, true);
        this.attach(bindInfo.bindObj, crossPoint.line2, true);
      }

      const elevationText = Decoration.drawElevationText(object.elevation, scale.drawingUoM.abbreviation, null);
      this.attach(bindInfo.bindObj, elevationText, true);

      if (bindInfo.bindObj.decorations) {
        bindInfo.bindObj.updateDecorations(false);
        bindInfo.bindObj.showDecorations(true, false);
      }
    }

    return currentElevation;
  }

  private bindDecoration(object: any, scale: Scale) {
    if (object.type === 'circle' && object.adder && object.adder > 0) {
      const adderText = Decoration.drawAdderText(object.adder + scale.drawingUoM.abbreviation, null);
      this.attach(object, adderText, true);
      object.updateDecorations(false);
      object.showDecorations(true);
    }

    if (object.type === 'circle' && object.pointText && Config.showPointText) {
      const pointText = Decoration.drawText(object.pointText, {
        position: (object.adder && object.adder > 0) || object.elevation ? 'bottom-right' : 'top-right',
        backgroundColor: object.pointTextBackground || DEFAULT_POINT_TEXT_BACKGROUND,
        fill: object.pointTextColor || DEFAULT_POINT_TEXT_COLOR,
      });
      this.attach(object, pointText, true);
      object.updateDecorations(false);
      object.showDecorations(true);
    }

    if (object.type === 'line' && object.groupType === 'dimensionLine') {
      const objectLengthFormatted = this.localizationUtilities.localizeNumber(object.area);
      const lengthText = this.drawLengthText(objectLengthFormatted, null);
      this.attach(object, lengthText, true);
      object.updateDecorations(false);
      object.showDecorations(true);
    }

    if (object.type === 'circle' && object.multiDrawingLink && object.multiDrawingLink.linkRevisionId !== 'PENDING') {
      const position = object.ordinal === 1 ? 'left' : 'right';
      const link = Decoration.drawLink({
        position: position,
        multiDrawingLink: object.multiDrawingLink,
      });
      this.attach(object, link, true);
      object.updateDecorations(false);
      object.showDecorations(true);
    }
  }
}

function extend(a, b) {
  const result: Record<any, any> = { ...a };
  Object.keys(b).forEach((keyOfB) => {
    const val = b[keyOfB];
    if (val !== undefined) {
      result[keyOfB] = val;
    }
  });
  return result;
}
