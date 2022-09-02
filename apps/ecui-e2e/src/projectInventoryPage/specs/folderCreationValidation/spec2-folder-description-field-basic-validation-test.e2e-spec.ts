import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('Folder Description field basic validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Clicking on the description field should change to display its edit status', async () => {
    await projectInventoryPage.clickFolderDescriptionField(0);
    expect(await projectInventoryPage.isFolderDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test02 - The description of the folder can be the same as the folder name', async () => {
    await projectInventoryPage.editFolderDescription(0, jsonProjectInventoryPage.listOfDefaultFolders[0]);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderDescriptionFieldBorderBottomRed(0)).toBe(false);
  });
});
