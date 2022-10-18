import { Injectable } from '@angular/core';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { CanvasStyle, linePatternMap } from '@hcworkspace/shared/canvas-framework/model';

@Injectable({
  providedIn: 'root'
})
export class CanvasStyleMapper {
  public mapToCanvasProperties(style: Style): CanvasStyle {
    const canvasProperties = {
      fill: style.fillColor,
      stroke: style.lineColor,
      strokeWidth: style.strokeWidth,
      vertexStroke: style.pointColor,
      highlighterColor: style.highlighterColor,
      highlighterWidth: style.highlighterWidth,
      linePattern: linePatternMap[style.linePattern],
      styleId: style.id,
      circleStyle: style.pointStyle,
      radius: style.pointSize,
      transparency: style.transparency,
      pointText: style.pointText,
      opacity: style.opacity,
      symbolPointId: style.symbolPointId,
    };

    return canvasProperties;
  }
}
