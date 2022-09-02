import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('Folder option validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickAddButton();
  });

  afterAll(async () => {
    await projectInventoryPage.clickCancelButtonAddFolderDialog();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, folder name text input field should have the focus', async () => {
    await projectInventoryPage.selectAnOptionFromAddDropBox(jsonProjectInventoryPage.addDropDownListItems[0]);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomBlueAddFolderDialog()).toBe(true);
  });

  it('Test02 - Verify the title of add folder dialog', async () => {
    expect(await projectInventoryPage.getAddFolderDialogTitle()).toBe(jsonProjectInventoryPage.addFolderDialogTitle);
  });

  it('Test03 - By default, folder name field should be blank', async () => {
    expect(await projectInventoryPage.getFolderNameInputTextAddFolderDialog()).toBe('');
  }); 

  it('Test04 - By default, create button should be in the disabled state', async () => {
    expect(await projectInventoryPage.isCreateButtonEnabledAddFolderDialog()).toBe(false);
  });

  it('Test05 - By default, cancel button should be in the enabled state', async () => {
    expect(await projectInventoryPage.isCancelButtonEnabledAddFolderDialog()).toBe(true);
  });

});