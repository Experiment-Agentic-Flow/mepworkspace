import { Injectable } from '@angular/core';
import { fabric } from 'fabric';
import { PointStyleRenderer } from '../renderers/point-style-renderer';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsCircleStyled {
  constructor(private pointStyleRenderer: PointStyleRenderer) {}

  initializeExtension() {
    const pointStyleRenderer = this.pointStyleRenderer;

    fabric.Circle.prototype._render = function (ctx) {
      const renderCanvas = {
        ctx,
        options: {
          renderFill: () => this._renderFill(ctx),
          renderStroke: () => this._renderStroke(ctx),
        },
      };
      const renderStyle = {
        circleStyle: this.circleStyle,
        symbolPointId: this.symbolPointId,
        size: this.radius * 2,
        fill: this.fill,
        stroke: { width: this.strokeWidth, color: this.stroke },
        cacheMissCallback: () => this._requestRerender(),
      };
      pointStyleRenderer.render(renderCanvas, renderStyle);
    };

    const attributeNames = new Set(fabric.Circle.ATTRIBUTE_NAMES);
    attributeNames.add('circleStyle');
    attributeNames.add('symbolPointId');
    fabric.Circle.ATTRIBUTE_NAMES = [...attributeNames];

    // Called by fabric.Circle.prototype.toSVG: this._createBaseSVGMarkup(this._toSVG(reviver), { reviver: reviver });
    fabric.Circle.prototype._toSVG = function () {
      return [
        '<circle ',
        'COMMON_PARTS', // replaced by caller with common properties (e.g. "fill", etc.)
        `circleStyle="${this.circleStyle}" `,
        `symbolPointId="${this.symbolPointId}" `,
        `r="${this.radius}" `,
        `angle="${this.angle}" `,
        `flipX="${this.flipX}" `,
        `flipY="${this.flipY}" `,
        ' />\n',
      ];
    } as any;

    const fromElement_super = fabric.Circle.fromElement as any as (
      element: SVGElement,
      callback: (circle) => void
    ) => void;
    fabric.Circle.fromElement = function (element, callback) {
      fromElement_super(element, (circle) => {
        // fromElement overridden because base function incorrectly parses symbolPointId as float
        circle.symbolPointId = element.getAttribute('symbolPointId');

        circle.angle = numberFromAttribute(element.getAttribute('angle'));
        circle.flipX = booleanFromAttribute(element.getAttribute('flipX'));
        circle.flipY = booleanFromAttribute(element.getAttribute('flipY'));

        callback(circle);
      });
    } as any;

    fabric.Circle.prototype['_assignTransformMatrixProps'] = function () {
      // overriding _assignTransformMatrixProps to not reset a previously set angle or flip
    };

    function numberFromAttribute(str) {
      return +str || 0;
    }

    function booleanFromAttribute(str) {
      return str === 'true';
    }
  }
}
