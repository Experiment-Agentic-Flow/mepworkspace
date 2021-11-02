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

  public async LaunchContextMenuAtLocationClickMenuOption(ClickType, xCoord, yCoord, MenuOption) {
    switch (ClickType) {
      case 'SingleClick':
        await this.AnnotationHelper.moveMouseToSpecificXYCoordRightClick(xCoord, yCoord);
        break;
      case 'DoubleClick':
        await this.AnnotationHelper.MoveMouseToXYCoordDoubleLeftClick(xCoord, yCoord);
        await this.AnnotationHelper.rightClick()
        break;
      default:
        console.log('ClickType is invalid !!!' + ClickType);
    };
    await this.ContextMenuPage.ClickContextMenuOption(MenuOption);


    // await this.AnnotationHelper.moveMouseToSpecificXYCoordRightClick(xCoord, yCoord);
    // await this.ContextMenuPage.ClickContextMenuOption(MenuOption);
  };


  public async LaunchContextMenuAtLocationClickUndo(ClickType, xCoord, yCoord, MenuOption, Count) {
    for (let i = 0; i < Count; i++) {
      await this.LaunchContextMenuAtLocationClickMenuOption(ClickType, xCoord, yCoord, MenuOption)
    };
  };

} // end ContextMenuHelper
