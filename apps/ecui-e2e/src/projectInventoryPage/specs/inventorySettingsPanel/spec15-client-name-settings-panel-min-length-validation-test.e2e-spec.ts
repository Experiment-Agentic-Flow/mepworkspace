import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { ProjectCreationGlobals } from '../../../globals/project-creation-global';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { ProjectGlobals } from '../../../globals/project-landing-page-globals';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonCommon = require('../../../common/testData/data.json');
const jsonProjectsData = require('../../../projectCreation/testData/data.json');

describe('Client name field min length validation', () => {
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
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - If the user shifts the focus away from the client drop-down when there are not over 2 characters in it, then the min length error string has to be displayed', async () => {
    await projectCreationPage.enterClientName(generateUniqueName(2));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.isClientNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the min length error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getClientErrorString()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it('Test03 - Min length error message should disappear once the user rectifies the error', async () => {
    await projectCreationPage.enterClientName(generateUniqueName(3));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.isClientNameFieldBorderBottomRed()).toBe(false);
  });
});
