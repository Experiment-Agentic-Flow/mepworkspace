import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe('Project name Max length validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Project name field has to accept upto 150 characters', async () => {
    await projectCreationPage.editProjectName(generateUniqueName(150));
    expect(await projectCreationPage.isProjectNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Project name field must be no more than 150 characters', async () => {
    await projectCreationPage.editProjectName(generateUniqueName(160));
    expect(await projectCreationPage.isProjectNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - Verify the max length error string', async () => {
    expect(await projectCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.maxLength150char);
  });

  it('Test04 - Next button should be in the disabled state', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(false);
  });

  it('Test05 - On clearing the 151th character max length error message has to disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isProjectNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test06 - Next button should be in the enabled state', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(true);
  });
});
