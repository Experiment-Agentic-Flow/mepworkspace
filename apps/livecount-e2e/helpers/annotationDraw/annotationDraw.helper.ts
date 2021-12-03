import { browser, protractor } from 'protractor/built';
import { AddersHelper } from './adders.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CanvasToolbarHelper } from '../canvas/canvasToolbar.helper';
import { ContextMenuHelper } from '../contextMenu/contextMenu.helper';
import { MenuPage } from '../../../hcui-e2e/page-models/common/menu.page';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';

export class AnnotationDrawHelper {
  constructor() {
    this.AddersHelper = new AddersHelper();
    this.AnnotationHelper = new AnnotationHelper();
    this.CanvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
    this.CanvasToolbarHelper = new CanvasToolbarHelper();
    this.ContextMenuHelper = new ContextMenuHelper();
    this.MenuPage = new MenuPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
  }

  AddersHelper: AddersHelper;
  AnnotationHelper: AnnotationHelper;
  CanvasAnnotationToolbarPage: CanvasAnnotationToolbarPage;
  CanvasToolbarHelper: CanvasToolbarHelper;
  ContextMenuHelper: ContextMenuHelper;
  MenuPage: MenuPage;
  LeftHandMenuPage: LeftHandMenuPage;

  public async DrawAnyBasicAnnotation(annotationType, drawType, xArray, yArray, endRun: boolean, styleName?) {
    if (styleName != null) {
      await this.CanvasToolbarHelper.SelectNewStyleByName(styleName);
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
    if (endRun) {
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

  public async DrawLengthRunWithAdders(xArray, yArray , AdderValue, multipleAdders: boolean, xAddersArray?, yAddersArray?) {
    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('length');

    if (multipleAdders === false) {
      await this.AnnotationHelper.moveMouseToSpecificXYCoordRightClick(700,100);
      await this.AddersHelper.LaunchAddersModeUpdateAndApplyAdderValue('spacebar', AdderValue)
      await this.AnnotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
    };

    if (multipleAdders === true) {
      for (let i = 0; i < xArray.length; i++) {
        await this.AnnotationHelper.mouseMoveToXYCoordClick(xArray[i], yArray[i]);
        await browser.sleep(300)
        await this.AddersHelper.LaunchAddersModeUpdateAndApplyAdderValue('spacebar', AdderValue[i])
        await browser.sleep(300)
        await this.AnnotationHelper.mouseMoveToXYCoordClick(xAddersArray[i], yAddersArray[i]); 
        await browser.sleep(300)
        await this.AnnotationHelper.pressSpacebar(); 
        await browser.sleep(300)
    };
 
    } else {
        console.log("Single / Multiple Value Adder Run not specified");
    };
    await this.AnnotationHelper.endRun();
  }

  public async DrawLengthRunWithAdderContextMenu(AdderValue, xArray, yArray) {
    await this.CanvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('length');
    await this.AddersHelper.LaunchAddersModeUpdateAndApplyAdderValue('contextMenu', AdderValue)
    await this.AnnotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
    await this.ContextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 400, 400, 'toggleAdders');
    await this.ContextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 400, 400, 'commitRun');
  }

} // end AnnotationDrawHelper
