import { Injectable } from '@angular/core';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import Calculate from './calculate';
import { ObjectFactory } from './object-factory';
import Utilities from './utilities';

@Injectable({
  providedIn: 'root',
})
export class PatternUtils {
  constructor(private utilities: Utilities) {}

  createSecondarySearchAreaRectangle(secondarySearchArea: SecondarySearchArea): fabric.Rect {
    const options = {
      groupId: secondarySearchArea.searchId,
      groupType: AnnotationsConstants.GROUP_TYPE.secondarySearchAreaRectangle,
      stroke: '#ffa500',
      vertexStroke: '#ffa500',
      angle: 360 - secondarySearchArea.orientation,
    };

    const coords = Calculate.getCanvasCoordsFromPatternCoords(secondarySearchArea.centerX, secondarySearchArea.centerY);

    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const is90DegreesRotation = Calculate.is90DegreesRotation(img.angle);
    const width = is90DegreesRotation ? secondarySearchArea.height : secondarySearchArea.width;
    const height = is90DegreesRotation ? secondarySearchArea.width : secondarySearchArea.height;
    const rectangle = ObjectFactory.buildRectangle(
      options,
      coords.y,
      coords.x,
      width / (Config.PNG_IMAGE_DPI / Config.DRAWING_DPI),
      height / (Config.PNG_IMAGE_DPI / Config.DRAWING_DPI)
    );

    rectangle.strokeWidth = 2;
    rectangle.width += rectangle.strokeWidth;
    rectangle.height += rectangle.strokeWidth;

    this.utilities.setObjectSpecialStyle(rectangle);
    rectangle.setCoords();
    return rectangle;
  }
}
