import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../globals/add-estimate-item-dialog-global';
import { CreateAssemblyPage } from '../pages/createAssembly.page';

const createAssemblyPage = new CreateAssemblyPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

export class AddMemberUtil {
  public async openAddToAssemblyDialog() {
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
  }
  public async selectAnItemFromTheRightPaneAndClickAddButton(indexNumber: number) {
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(indexNumber);
    await addEstimateItemDialogPage.clickAddButton();
  }
  public async selectItemsFromTheRightPaneAndAddToAssembly() {
    const len = (await addEstimateItemDialogPage.getListOfItemsInTheMiddlePane()).length;
    for (let i = 0; i < len; i++) {
      await this.selectAnItemFromTheRightPaneAndClickAddButton(i);
      if (i !== (len-1)) {
        await this.openAddToAssemblyDialog();
      }
    }
    await addEstimateItemDialogPage.clickCancelButton();
  }
}
