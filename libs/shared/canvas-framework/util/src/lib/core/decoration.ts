import { fabric } from 'fabric';
import * as $ from 'jquery';
import Config from '../config/config';
import Calculate from './calculate';
import ActiveCanvas from '../+state/active-canvas';

/** object decorations
 * build object with Decorations.draw<OBJECT>
 * pass options to specify special formatting or other considerations
 * special type is determined by builder method called, might want to consolidate but figure we can use the draw<OBJECT> functions to specify
 * different objects in the future
 *      Decorations.
 *                  getDefaultOptions
 *                  drawText
 *                  drawLengthText
 *                  drawElevationText
 *                  drawAdderText
 *                  drawLink
 *                  drawCrossPoint
 *                  attach (creates methods updateDecorations, showDecorations and removeDecorations on a canvas object)
 *                  updateDecorationText
 *                  getDecorationBindingPoint
 */
export default class Decoration {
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

  static drawLengthText(text: string, options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);

    properties.specialType = 'lengthDecoration';

    var textDecoration = new fabric.Text(text, properties);
    return textDecoration;
  }

  static drawElevationText(value: number, uom: string, options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);
    properties.specialType = 'elevationDecoration';
    properties.position = 'top-right';
    var sign = value > 0 ? '+' : '';
    var textDecoration = new fabric.Text(sign + value + uom, properties);
    return textDecoration;
  }

  static drawAdderText(text: string, options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);

    properties.specialType = 'adderDecoration';
    properties.position = 'top-right';

    var textDecoration = new fabric.Text(text, properties);
    return textDecoration;
  }

  static drawLink(text: string, options: any) {
    var properties = $.extend({}, Decoration.getDefaultOptions(), options);

    properties.specialType = 'linkDecoration';

    properties.fontFamily = 'WebDings';
    properties.fontSize = 20;
    properties.fill = '#FFBE00';

    var linkDecoration = new fabric.Text(text, properties);
    return linkDecoration;
  }

  static drawCrossPoint(x: number, y: number, radius: number, style: any) {
    // given a point x1, y1
    // draw 2 lines that intersect the point and is bigger than the radius
    var x1, y1, x2, y2, x3, y3, x4, y4;
    var crossPoint: any = {};
    x1 = x - radius * 1.5;
    y1 = y + radius * 1.5;
    x2 = x + radius * 1.5;
    y2 = y - radius * 1.5;
    x3 = x + radius * 1.5;
    y3 = y + radius * 1.5;
    x4 = x - radius * 1.5;
    y4 = y - radius * 1.5;
    crossPoint.line1 = new fabric.Line([x1, y1, x2, y2], {
      fill: 'rgba(15, 15, 15, 0.77)',
      stroke: 'rgba(15, 15, 15, 0.77)',
      strokeDashArray: style,
      strokeWidth: 2,
      originX: 'center',
      originY: 'center',
      selectable: false,
      locked: true,
      isBehind: true,
      specialType: 'crossPoint',
      position: 'center',
    } as any); //todo remove nasty any by extending lineoptions

    crossPoint.line2 = new fabric.Line([x3, y3, x4, y4], {
      fill: 'rgba(15, 15, 15, 0.77)',
      stroke: 'rgba(15, 15, 15, 0.77)',
      strokeDashArray: style,
      strokeWidth: 2,
      originX: 'center',
      originY: 'center',
      selectable: false,
      locked: true,
      isBehind: true,
      specialType: 'crossPoint',
      position: 'center',
    } as any); //todo remove nasty any by extending lineoptions

    return crossPoint;
  }

  static attach(object: any, decoration: any, persist: boolean) {
    object.decorations = object.decorations || [];
    object.persistDecorations = persist;

    if (!object.decorations.includes(decoration.specialType)) {
      decoration.isVisible = false;
      decoration.persist = persist;
      object.decorations.push(decoration);
    }

    object.updateDecorations =
      object.updateDecorations ||
      function (updateText: boolean) {
        object.decorations.forEach(function (decoration: any) {
          if (Config.DRAWINGSCALE.scaleType !== 'NoScale') {
            var point = Decoration.getDecorationBindingPoint(object, decoration);
            var text = updateText ? Decoration.updateDecorationText(object, decoration) : decoration.text;

            decoration.set({ left: point.x, top: point.y, text: text });
          }
        });
      };

    object.showDecorations =
      object.showDecorations ||
      function (show: boolean, flatten: boolean) {
        object.decorations.forEach(function (decoration: any) {
          if (!object.visible) {
            //if object is not visible we really shouldnt be showing the decoration
            ActiveCanvas.canvas.remove(decoration);
            decoration.isVisible = decoration.visible = false;
          } else if (show && decoration.isVisible) {
            //do nothing
          } else if (
            show &&
            (object.counted ||
              (object.adder && object.adder > 0) ||
              (object.elevation && object.elevation > 0) ||
              decoration.persist)
          ) {
            var visible = true;

            if (decoration.specialType === 'adderDecoration' || decoration.specialType === 'elevationDecoration') {
              visible = Config.showAdderAndElevation || object.visibleDecorations === true; // object.visibleDecorations can be undefined and (false || undefined = undefined)
            }

            if (decoration.specialType === 'crossPoint') {
              // display always the crossPoint
              visible = true;
            }

            decoration.visible = decoration.isVisible = visible;
            decoration.hidden = !visible;
            ActiveCanvas.canvas.add(decoration);

            if (flatten && decoration.specialType === 'crossPoint') {
              decoration.sendToBack();
            }
          } else if (!show) {
            if (decoration.specialType === 'crossPoint') {
              // display always the crossPoint
              return;
            }

            if (decoration.persist) {
              if (Config.showAdderAndElevation) {
                if (!decoration.isVisible) {
                  decoration.visible = decoration.isVisible = true;
                  ActiveCanvas.canvas.add(decoration);

                  if (flatten && decoration.specialType === 'crossPoint') decoration.sendToBack();
                }
              } else {
                decoration.isVisible = decoration.visible = false;
                ActiveCanvas.canvas.remove(decoration);
              }
            } else {
              decoration.isVisible = decoration.visible = false;
              ActiveCanvas.canvas.remove(decoration);
            }
          }
        });

        object.visibleDecorations = false; // reset the value for visibleDecorations
      };

    object.removeDecorations =
      object.removeDecorations ||
      function () {
        object.decorations.forEach(function (decoration: any) {
          ActiveCanvas.canvas.remove(decoration);
        });
        object.decorations.length = 0;
      };
  }

  //update object decoration according to type,
  static updateDecorationText(object: any, decoration: any) {
    var text;
    switch (decoration.specialType) {
      case 'lengthDecoration':
        text = object.length + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object length
        break;
      case 'elevationDecoration':
        text = object.elevation + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object elevation
        break;
      case 'areaDecoration':
        text = object.area + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object area
        break;
      case 'perimeterDecoration':
        text = object.perimeter + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object perimeter
        break;
      case 'adderDecoration':
        text = object.adder + Config.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object elevation
        break;
      case 'textDecoration':
      case 'linkDecoration':
        text = decoration.text; //doesn't change
        break;
      default:
        text = decoration.text; //doesn't change
    }
    return text;
  }

  //gets the location to bind the decoration based on object type and decoration.position
  //TODO: handle decoration.offset; distance from object in pixels
  static getDecorationBindingPoint(object: any, decoration: any) {
    var point;
    switch (object.type) {
      case 'line':
        point = Calculate.lineCenterPoint(object.x1, object.y1, object.x2, object.y2);
        break;
      case 'circle':
        point = Calculate.circleOffsetPoint(
          object.left,
          object.top,
          object.radius,
          decoration.offset,
          decoration.position
        );
        break;
      default:
        //default circle binding location
        point = Calculate.circleOffsetPoint(
          object.left,
          object.top,
          object.radius,
          decoration.offset,
          decoration.position
        );
        break;
    }

    return point;
  }
}
