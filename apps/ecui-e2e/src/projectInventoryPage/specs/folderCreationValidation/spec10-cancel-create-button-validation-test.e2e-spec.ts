import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryGlobals } from '../../../globals/project-inventory-global';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('Cancel and Create button validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
  });

  beforeEach(async () => {
    await projectInventoryPage.clickAddButton();
    await projectInventoryPage.selectAnOptionFromAddDropBox(jsonProjectInventoryPage.addDropDownListItems[0]);
    await projectInventoryPage.editFolderNameAddFolderDialog();
  })

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Clicking on the cancel button should not create new folder', async () => {
    await projectInventoryPage.clickCancelButtonAddFolderDialog();
    expect(await projectInventoryPage.getListOfFoldersInAPage()).not.toContain(ProjectInventoryGlobals.folderName);
  });

  it('Test02 - Clicking on the create button should create new folder with the given name', async () => {
    await projectInventoryPage.clickCreateButtonAddFolderDialog();
    expect(await projectInventoryPage.getListOfFoldersInAPage()).toContain(ProjectInventoryGlobals.folderName);
  });

});
