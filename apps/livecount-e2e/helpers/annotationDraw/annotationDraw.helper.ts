import { browser } from 'protractor';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page'; 

export class AnnotationDrawHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper()
    this.CanvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  }
    AnnotationHelper: AnnotationHelper  
    CanvasAnnotationToolbarPage: CanvasAnnotationToolbarPage;
 

  public async DrawAnyBasicAnnotation(annotationType, drawType) {

    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);
    switch (drawType) {
        case'clickAndMoveTo':
          await this.AnnotationHelper.moveMouseToStartPositionClickMoveToEndPositionClick(450, 550, 95, 95)
            //await this.AnnotationHelper.moveMouseToStartPositionClickMoveToEndPositionClick(xArray[0], xArray[1], yArray[0], yArray[1])
            break;
        case'clickAndDrag':
            await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(450, 550, 95, 95);
            break;
        default:
            console.log('Draw Type is invalid !!!' + drawType);
    };
    await this.AnnotationHelper.endRun();
  };

} // end AnnotationDrawHelper
