import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CanvasToolbarHelper } from '../canvas/canvasToolbar.helper';
import { MenuPage } from '../../../hcui-e2e/page-models/common/menu.page';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';


export class AnnotationDrawHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.CanvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
    this.CanvasToolbarHelper = new CanvasToolbarHelper();
    this.MenuPage = new MenuPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
  }

  AnnotationHelper: AnnotationHelper;
  CanvasAnnotationToolbarPage: CanvasAnnotationToolbarPage;
  CanvasToolbarHelper: CanvasToolbarHelper;
  MenuPage: MenuPage;
  LeftHandMenuPage: LeftHandMenuPage;

  public async DrawAnyBasicAnnotation(annotationType, drawType, xArray, yArray, endRun:boolean, styleName?) {
    if (styleName != null) {
      await this.CanvasToolbarHelper.SelectNewStyleByName(styleName)
    } else {
      await console.log('Style Name not defined');
    }
    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);
    switch (drawType) {
      case 'click':
        await this.AnnotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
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
    if (endRun){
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

  public async MoveAnnotationVerifyMoveRetained(xArrayMoveStart, xArrayMoveEnd, yArrayMoveStart, yArrayMoveEnd) {
    await browser.sleep(500);

    await this.AnnotationHelper.mouseMoveToXYCoordClick(xArrayMoveStart, yArrayMoveStart);
    await this.AnnotationHelper.clickAndDragMouseFromOneLocationToAnother(
      xArrayMoveStart,
      xArrayMoveEnd,
      yArrayMoveStart,
      yArrayMoveEnd
    );
    await this.MenuPage.ClickDrawingsMenu();
    await this.LeftHandMenuPage.ClickTakeoffLink();
  }

  public async DrawAnnotationWithPolarMode(annotationType, xArray, yArray, endRun?) {
    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('polarMode');
    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar(annotationType);
    await this.AnnotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
    if (endRun != null) {
      await this.AnnotationHelper.endRun();
    } else {
      await console.log('endRun value not defined');
    }
  }
  
} // end AnnotationDrawHelper
