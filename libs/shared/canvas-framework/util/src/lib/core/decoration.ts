import { Injectable } from '@angular/core';
import { AnnotationObjectInfo, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import * as $ from 'jquery';
import { Subject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import { DecorationSpecialTypes } from '../models/decoration-special-types';
import Calculate from './calculate';

@Injectable({
  providedIn: 'root',
})
export default class Decoration {
  private static readonly buildLengthDecorationSubject: Subject<fabric.Text> = new Subject<fabric.Text>();
  buildLengthDecoration$ = Decoration.buildLengthDecorationSubject.asObservable();

  constructor(private annotationObjectInfo: AnnotationObjectInfo) {}

  static getDefaultOptions() {
    var options = {
      fontSize: 16,
      fontStyle: 'bold',
      padding: 6,
      backgroundColor: '#ffffff',
      selectable: false,
      specialType: '',
      position: 'top',
      offset: 10,
    };
    return options;
  }

  static drawText(text: string, options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);

    properties.specialType = 'textDecoration';

    var textDecoration = new fabric.Text(text, properties);
    return textDecoration;
  }

  static drawLengthText(text: string, options?: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);

    properties.specialType = DecorationSpecialTypes.lengthDecoration;

    var textDecoration = new fabric.Text(text, properties);

    this.buildLengthDecorationSubject.next(textDecoration);

    return textDecoration;
  }

  static drawElevationText(value: number, uom: string, options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);
    properties.specialType = DecorationSpecialTypes.elevationDecoration;
    properties.position = 'top-right';
    var sign = value > 0 ? '+' : '';
    var textDecoration = new fabric.Text(sign + value + uom, properties);
    return textDecoration;
  }

  static drawAdderText(text: string, options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);

    properties.specialType = DecorationSpecialTypes.adderDecoration;
    properties.position = 'top-right';

    var textDecoration = new fabric.Text(text, properties);
    return textDecoration;
  }

  static drawLink(options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);
    properties.specialType = DecorationSpecialTypes.linkDecoration;
    properties.supportHover = true;
    properties.fill = '#FFBE00';
    properties.stroke = '#FFBE00';
    properties.strokeWidth = 2;
    properties.offset = 10;
    properties.originX = 'center';
    properties.originY = 'center';

    const path = `M ${options.position === 'left' ? 31 : 45} 30 L 38 23 L 38 38 z`;
    return new fabric.Path(path, properties);
  }

  static drawCrossPoint(x: number, y: number, radius: number, style: any) {
    // given a point x1, y1
    // draw 2 lines that intersect the point and is bigger than the radius
    const multiplier = 2.5;
    var x1, y1, x2, y2, x3, y3, x4, y4;
    x1 = x - radius * multiplier;
    y1 = y + radius * multiplier;
    x2 = x + radius * multiplier;
    y2 = y - radius * multiplier;
    x3 = x + radius * multiplier;
    y3 = y + radius * multiplier;
    x4 = x - radius * multiplier;
    y4 = y - radius * multiplier;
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
    } as any); //todo remove nasty any by extending lineoptions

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
    } as any); //todo remove nasty any by extending lineoptions

    return { line1, line2 };
  }

  attach(object: any, decoration: any, persist = false) {
    object.decorations = object.decorations || [];
    object.persistDecorations = persist;

    if (!object.decorations.includes(decoration.specialType)) {
      decoration.isVisible = false;
      decoration.persist = persist;
      object.decorations.push(decoration);
    }

    object.updateDecorations ||= (updateText: boolean) => {
      object.decorations.forEach((decoration: any) => {
        const point = this.getDecorationBindingPoint(object, decoration);
        const text = updateText ? Decoration.updateDecorationText(object, decoration) : decoration.text;

        decoration.set({ left: point.x, top: point.y, text });
      });
    };

    object.showDecorations ||= (show: boolean, flattenCrossPoints: boolean) => {
      object.decorations.forEach((decoration) => {
        let showDecoration = show;
        if (!object.visible) {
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
        object.updateDecorations(true);
      }

      delete object.visibleDecorations; // reset the value for visibleDecorations

      function _showDecoration(decoration) {
        if (decoration.isVisible) {
          //do nothing
          return;
        }

        const { counted, adder, elevation } = object;
        if (counted || adder > 0 || elevation > 0 || decoration.persist) {
          let visible = true;
          if (
            decoration.specialType === DecorationSpecialTypes.adderDecoration ||
            decoration.specialType === DecorationSpecialTypes.elevationDecoration
          ) {
            visible = Boolean(Config.showAdderAndElevation || object.visibleDecorations);
          } else if (decoration.specialType === DecorationSpecialTypes.textDecoration) {
            visible = Boolean(Config.showPointText);
          }

          decoration.visible = decoration.isVisible = visible;
          decoration.hidden = !visible;

          if (decoration.visible) {
            const canvas = object.canvas || ActiveCanvas.canvas;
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

    object.removeDecorations ||= () => {
      object.decorations.forEach((decoration) => {
        ObjectUtils.remove(decoration);
      });
      object.decorations.length = 0;
    };
  }

  //update object decoration according to type,
  static updateDecorationText(object: any, decoration: any) {
    var text: string;
    switch (decoration.specialType) {
      case DecorationSpecialTypes.lengthDecoration:
        text = object.length + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object length
        break;
      case DecorationSpecialTypes.areaDecoration:
        text = object.area + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object area
        break;
      case DecorationSpecialTypes.perimeterDecoration:
        text = object.perimeter + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object perimeter
        break;
      case DecorationSpecialTypes.adderDecoration:
        text = object.adder + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object elevation
        break;
      case DecorationSpecialTypes.elevationDecoration:
      case DecorationSpecialTypes.textDecoration:
      case DecorationSpecialTypes.linkDecoration:
        text = decoration.text; //doesn't change
        break;
      default:
        text = decoration.text; //doesn't change
    }
    return text;
  }

  /**
   * @returns the location to bind the decoration based on object type and decoration.position
   */
  getDecorationBindingPoint(object, decoration: { offset: number; position: string }) {
    var point: { x: number; y: number };
    switch (object.type) {
      case 'line':
        point = Calculate.getLineCenterPoint(object.x1, object.y1, object.x2, object.y2);
        break;
      case 'circle':
        point = Calculate.getCircleOffsetPoint(
          object.left,
          object.top,
          object.radius,
          decoration.offset,
          decoration.position
        );
        break;
      default:
        //default circle binding location
        point = Calculate.getCircleOffsetPoint(
          object.left,
          object.top,
          object.radius,
          decoration.offset,
          decoration.position
        );
        break;
    }

    const offset = this.annotationObjectInfo.getAbsoluteCoordsOffset(object);
    point.x += offset.left;
    point.y += offset.top;

    return point;
  }
}
