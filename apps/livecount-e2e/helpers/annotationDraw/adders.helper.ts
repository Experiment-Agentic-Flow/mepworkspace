import { browser} from 'protractor/built';
import { AddersPage } from '../../page-models/adders.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ContextMenuHelper } from '../contextMenu/contextMenu.helper';
export class AddersHelper {
  constructor() {
    this.AddersPage = new AddersPage();
    this.AnnotationHelper = new AnnotationHelper();
    this.ContextMenuHelper = new ContextMenuHelper()
  }

  AddersPage: AddersPage;
  AnnotationHelper: AnnotationHelper;
  ContextMenuHelper: ContextMenuHelper;

  public async LaunchAddersModeUpdateAndApplyAdderValue(AddersModeLaunch, AdderValue) {
    switch (AddersModeLaunch) {
      case 'spacebar':
        await this.AnnotationHelper.pressSpacebar();
        break;
      case 'contextMenu':
        await this.ContextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 150, 300, 'toggleAdders')
        break;
      default:
        console.log('AddersModeLaunch is invalid !!!' + AddersModeLaunch);
    };
    await browser.sleep(5000);
    await this.AddersPage.SendKeysAdderTextBox(AdderValue);
    await browser.sleep(100);
    await this.AddersPage.ClickChangeAdderValueButton();
  };

} // end AddersHelper
