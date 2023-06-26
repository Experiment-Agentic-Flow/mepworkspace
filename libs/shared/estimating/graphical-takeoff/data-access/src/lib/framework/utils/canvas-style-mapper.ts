import { Injectable } from '@angular/core';
import { CanvasStyle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';

@Injectable({
  providedIn: 'root',
})
export class CanvasStyleMapper {
  public mapToCanvasProperties(style: Style): CanvasStyle {
    const canvasProperties: CanvasStyle = {
      baseFill: style.fillColor,
      baseStroke: style.lineColor,
      strokeWidth: style.strokeWidth,
      baseVertexStroke: style.pointColor,
      highlighterColor: style.highlighterColor,
      highlighterWidth: style.highlighterWidth,
      linePattern: LinePatternProvider.getLinePatternFromLinePatternType(style.linePattern),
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
