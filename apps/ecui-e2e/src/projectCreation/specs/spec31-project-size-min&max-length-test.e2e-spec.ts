import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Project size min max length validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.editProjectName();
    await projectCreationPage.clickNextButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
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

  it('Test05 - Create button should be in the disabled state when there is max length error in the project size field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test06 - Max length error message displayed under the project size field should disappear when the user clears the 16th digit', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test07 - Create button should get enabled once the user rectifies the max length error in the project size field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});