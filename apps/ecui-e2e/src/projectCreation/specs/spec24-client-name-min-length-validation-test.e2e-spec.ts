import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Client name field min length validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.enterProjectNameAndClickNextButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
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

  it('Test03 - Create button should be in the disabled state when there is min length error in the client name field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test04 - Min length error message should disappear once the user rectifies the error', async () => {
    await projectCreationPage.editClientName(generateUniqueName(3));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.isClientNameFieldBorderBottomRed()).toBe(false);
  });

  it('Test05 - Create button should get enabled once the user rectifies the min length error in the client name field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
