import { Injectable } from '@angular/core';
import { fabric } from 'fabric';
import { PointStyleRenderer } from '../renderers/point-style-renderer';

@Injectable({
  providedIn: 'root'
})
export class FabricExtensionsCircleStyled {

  constructor(private pointStyleRenderer: PointStyleRenderer){
  }

  initializeExtension(){
    const pointStyleRenderer = this.pointStyleRenderer;

    fabric.Circle.prototype._render = function (ctx){
      const renderCanvas = {
        ctx,
        options: {
          renderFill: () => this._renderFill(ctx),
          renderStroke: () => this._renderStroke(ctx)
        }
      };
      const renderStyle = {
        circleStyle: this.circleStyle,
        symbolPointId: this.symbolPointId,
        size: this.radius * 2,
        fill: this.fill,
        stroke: {width: this.strokeWidth, color: this.stroke},
        cacheMissCallback: () => this._requestRerender(),
      };
      pointStyleRenderer.render(renderCanvas, renderStyle);
    };

    fabric.Circle.prototype.toSVG = function  () {
      const renderStyle = {
        circleStyle: this.circleStyle,
        symbolPointId: this.symbolPointId,
        size: this.radius * 2,
        fill: this.fill,
        stroke: {width: this.strokeWidth, color: this.stroke},
        left: this.left,
        top: this.top,
      }
      return pointStyleRenderer.toSVG(renderStyle);
    };

  }
}