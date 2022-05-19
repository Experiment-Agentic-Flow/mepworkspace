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

describe('Architect field min length validation settings panel', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - If the user shifts the focus away from the architect drop-down when there are not over 2 characters in it, then the min length error string has to be displayed', async () => {
    await projectCreationPage.enterArchitectName(generateUniqueName(2));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.isArchitectNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the min length error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.getArchitectErrorString()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it('Test03 - Min length error message should disappear once the user rectifies the error', async () => {
    await projectCreationPage.editArchitectName(generateUniqueName(3));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.isArchitectNameFieldBorderBottomRed()).toBe(false);
  });
});
