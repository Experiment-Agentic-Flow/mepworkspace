import { browser, protractor } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ContextMenuPage } from '../../page-models/contextMenu.page';

export class ContextMenuHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.ContextMenuPage = new ContextMenuPage();
  }
  AnnotationHelper: AnnotationHelper;
  ContextMenuPage: ContextMenuPage;

  public async LaunchContextMenuAtLocationClickMenuOption(xCoord, yCoord, MenuOption) {
    await this.AnnotationHelper.moveMouseToSpecificXYCoordRightClick(xCoord, yCoord);
    await this.ContextMenuPage.ClickContextMenuOption(MenuOption);
  };


  public async LaunchContextMenuAtLocationClickUndo(xCoord, yCoord, MenuOption, Count) {
    for (let i = 0; i < Count; i++) {
      await this.LaunchContextMenuAtLocationClickMenuOption(xCoord, yCoord, MenuOption)
    };
  };

  public async DeleteAnnotationByRightClick(xArray, yArray, MenuOption) {
    await this.AnnotationHelper.moveMouseToSpecificXYCoordRightClick(xArray, yArray);
    await this.ContextMenuPage.ClickContextMenuOption(MenuOption);
  };

} // end ContextMenuHelper
