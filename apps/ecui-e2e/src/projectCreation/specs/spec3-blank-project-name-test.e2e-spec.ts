import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Blank project name text input field validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - The user should not be allowed to tab out from the project name field by leaving it blank', async () => {
   await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isProjectNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the required field error string displayed under the project name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test03 - Next button should be in the disabled state when there is a required field error in the name field', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(false);
  });

  it('Test04 - The user should be allowed to access other components in the page when there is an error in the project name field', async () => {
    const code = generateUniqueName(1, 'numeric')
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.TAB, code);
    expect(await projectCreationPage.getProjectCode()).toBe(code);
  });

  it('Test05 - Make sure that the required field error is still retained with the project name field', async () => {
    expect(await projectCreationPage.isProjectNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test06 - Next button should remain to be in the disabled state until the user rectifies the required field error', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(false);
  });
});
