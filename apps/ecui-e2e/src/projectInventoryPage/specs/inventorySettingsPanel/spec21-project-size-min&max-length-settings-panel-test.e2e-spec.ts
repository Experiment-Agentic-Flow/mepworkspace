import { generateUniqueName } from '../../../common/utils/name-helper.util';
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

const jsonCommon = require('../../../common/testData/data.json');

describe('Project size min & max length validations settings panel', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Make sure that project size field has no min length restrictions', async () => {
    await projectCreationPage.enterProjectSize(generateUniqueName(1, "numeric"));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(false);
  });

  it('Test02 - Project size field should accept only upto 15 digits', async () => {
    await projectCreationPage.editProjectSize(generateUniqueName(15, "numeric"));
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Project size field must be no more than 15 digits', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(Number(generateUniqueName(1, "numeric")));
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Verify the max length error displayed under the project size field', async () => {
    expect(await projectCreationPage.getSizeErrorString()).toBe(jsonCommon.errorString.maxLength15char);
  });

  it('Test05 - Max length error message displayed under the project size field should disappear when the user clears the 16th digit', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

});