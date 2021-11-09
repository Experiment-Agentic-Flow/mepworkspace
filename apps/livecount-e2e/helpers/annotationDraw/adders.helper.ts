import { browser} from 'protractor/built';
import { AddersPage } from '../../page-models/adders.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';

export class AddersHelper {
  constructor() {
    this.AddersPage = new AddersPage();
    this.AnnotationHelper = new AnnotationHelper();
  }

  AddersPage: AddersPage;
  AnnotationHelper: AnnotationHelper;

  public async LaunchAddersModeUpdateAndApplyAdderValue(AdderValue) {
    await this.AnnotationHelper.pressSpacebar();
    await this.AddersPage.SendKeysAdderTextBox(AdderValue);
    await browser.sleep(100);
    await this.AddersPage.ClickChangeAdderValueButton();
  }

} // end AddersHelper
