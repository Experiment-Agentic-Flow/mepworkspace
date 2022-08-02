import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { ProjectCreationGlobals } from '../../../globals/project-creation-global';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { async } from 'q';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Gear Panel Project name min length validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ESCAPE);
    await projectInventoryPage.clickGearIcon();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - If the user shifts the focus away from the project name field when there are not over 2 characters in it, then the min length error string has to be displayed', async () => {
    await projectInventoryPage.editProjectNameGearPanel(generateUniqueName(2));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test02 - Verify the min length error string displayed under project name field', async () => {
    await browser.driver.switchTo().activeElement()
    .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectInventoryPage.getProjectNameErrorStringGearPanel()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it('Test03 - Min length error message displayed under the project name field should disappear once the user rectifies the error', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_RIGHT, generateUniqueName(1), protractor.Key.TAB);
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomRedGearPanel()).toBe(false);
  });
});
