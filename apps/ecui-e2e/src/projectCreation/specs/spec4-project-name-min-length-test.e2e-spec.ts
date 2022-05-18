import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { async } from 'q';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Project name Min length validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - If the user shifts the focus away from the project name field when there are not over 2 characters in it, then the min length error string has to be displayed', async () => {
    await projectCreationPage.editProjectName(generateUniqueName(2));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isProjectNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test02 - Verify the min length error string displayed under project name field', async () => {
    await browser.driver.switchTo().activeElement()
    .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it('Test03 - Next button should be in the disabled state when there is min length error in the project name field', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(false);
  });

  it('Test04 - Min length error message displayed under the project name field should disappear once the user rectifies the error', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_RIGHT, generateUniqueName(1), protractor.Key.TAB);
    expect(await projectCreationPage.isProjectNameFieldBorderBottomRed()).toBe(false);
  });

  it('Test05 - Next button should get enabled once the user rectifies the project name min length error', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(true);
  });

});
