import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';

export class MultipleAnnotationSelectHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
  }
  AnnotationHelper: AnnotationHelper;

  public async ControlClickAnnotationsMoveToLocation(xCoords, yCoords, xSource, xMoveTo, ySource, yMoveTo) {
    await this.AnnotationHelper.moveMouseToXYCoordsControlLeftClick(xCoords, yCoords);
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xSource, xMoveTo, ySource, yMoveTo);
  }

  public async BoxInAnnotationsMoveToLocation(xStart, xEnd, yStart, yEnd, xSource, xMoveTo, ySource, yMoveTo) {
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xStart, xEnd, yStart, yEnd);
    await browser.sleep(500);
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xSource, xMoveTo, ySource, yMoveTo);
  }

  public async DoubleClickAnnotationMoveToLocation(xCoord, yCoord, xSource, xMoveTo, ySource, yMoveTo) {
    await this.AnnotationHelper.MoveMouseToXYCoordDoubleLeftClick(xCoord, yCoord)
    await browser.sleep(500);
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xSource, xMoveTo, ySource, yMoveTo);
  }
} // end MultipleAnnotationSelectHelper
