import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('miscellaneous settings panel validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, X icon should have the focus', async () => {
    expect(await browser.driver.switchTo().activeElement().getAttribute('class')).toBe(jsonProjectInventoryPage.xButtonAttributeValue);
  });

  it('Test02 - Clicking on the pencil icon should change the project name field to display its edit status', async () => {
    await projectInventoryPage.clickPencilIcon();
    expect(await projectCreationPage.isProjectNameFieldBorderBottomBlue()).toBe(true);
  });
});
