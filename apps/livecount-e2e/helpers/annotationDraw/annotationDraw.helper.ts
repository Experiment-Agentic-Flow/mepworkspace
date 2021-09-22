import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';

export class AnnotationDrawHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.CanvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  }
  AnnotationHelper: AnnotationHelper;
  CanvasAnnotationToolbarPage: CanvasAnnotationToolbarPage;

  public async DrawAnyBasicAnnotation(annotationType, drawType, xArray, yArray, endRun?) {
    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);
    switch (drawType) {
      case 'click':
        await this.AnnotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
        //await this.AnnotationHelper.endRun();
        break;
      case 'clickAndDrag':
        await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(
          xArray[0],
          xArray[1],
          yArray[0],
          yArray[1]
        );
        break;
      default:
        console.log('Draw Type is invalid !!!' + drawType);
    }
    if (endRun != null) {
      await this.AnnotationHelper.endRun();
    } else {
      await console.log('endRun value not defined');
    }
  }

  public async UndoAnnotationDrawEscapeKey(EscapeUndoCount) {
    for (let i = 0; i < EscapeUndoCount; i++) {
      await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
    }
  }
} // end AnnotationDrawHelper
