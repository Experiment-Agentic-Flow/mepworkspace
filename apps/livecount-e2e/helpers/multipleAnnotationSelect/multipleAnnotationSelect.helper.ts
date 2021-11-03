import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';

export class MultipleAnnotationSelectHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
  }
  AnnotationHelper: AnnotationHelper;

  public async ControlClickAnnotationsModify(xCoords, yCoords, Action, xSource?, xMoveTo?, ySource?, yMoveTo?) {
    await this.AnnotationHelper.moveMouseToXYCoordsControlLeftClick(xCoords, yCoords);
    await browser.sleep(500);
    switch (Action) {
      case 'Move':
        await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xSource, xMoveTo, ySource, yMoveTo);
        break;
      case 'Delete':
        await this.AnnotationHelper.SendDeleteKey();
        break;
      default:
        console.log('Action is invalid !!!' + Action);
    }
  }

  public async BoxInAnnotationsModify(xStart, xEnd, yStart, yEnd, Action, xSource?, xMoveTo?, ySource?, yMoveTo?) {
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xStart, xEnd, yStart, yEnd);
    await browser.sleep(500);
    switch (Action) {
      case 'Move':
        await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xSource, xMoveTo, ySource, yMoveTo);
        break;
      case 'Delete':
        await this.AnnotationHelper.SendDeleteKey();
        break;
      default:
        console.log('Action is invalid !!!' + Action);
    }
  }

  public async DoubleClickAnnotationModify(xCoord, yCoord, Action, xSource?, xMoveTo?, ySource?, yMoveTo?) {
    await this.AnnotationHelper.MoveMouseToXYCoordDoubleLeftClick(xCoord, yCoord);
    await browser.sleep(500);
    switch (Action) {
      case 'Move':
        await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(xSource, xMoveTo, ySource, yMoveTo);
        break;
      case 'Delete':
        await this.AnnotationHelper.SendDeleteKey();
        break;
      default:
        console.log('Action is invalid !!!' + Action);
    }
  }
} // end MultipleAnnotationSelectHelper
