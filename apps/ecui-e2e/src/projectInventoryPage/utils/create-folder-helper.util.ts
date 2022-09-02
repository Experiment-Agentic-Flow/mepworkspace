import { waitForTextToBePresentInElement } from '../../common/utils/browser-wait-helper.util';
import { ProjectInventoryGlobals } from '../../globals/project-inventory-global';
import { ProjectInventoryPage } from '../pages/project-inventory.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

const projectInventoryPage = new ProjectInventoryPage();

const jsonProjectInventoryPage = require('../testData/data.json');

export class CreateFolderUtil {
  public async createNewFolder(folderName: string = generateUniqueName(4)) {
    await projectInventoryPage.clickAddButton();
    await projectInventoryPage.selectAnOptionFromAddDropBox(jsonProjectInventoryPage.addDropDownListItems[0]);
    await projectInventoryPage.editFolderNameAddFolderDialog(folderName);
    await projectInventoryPage.clickCreateButtonAddFolderDialog();
    await waitForTextToBePresentInElement(projectInventoryPage.folderNames.last(), ProjectInventoryGlobals.folderName);
  }
}
