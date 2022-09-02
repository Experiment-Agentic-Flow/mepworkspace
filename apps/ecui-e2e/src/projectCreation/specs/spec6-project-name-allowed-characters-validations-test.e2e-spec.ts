import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { async } from 'q';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonProjectsData = require('../testData/data.json');

describe('Project name allowed characters check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the project name field', async () => {
    await projectCreationPage.editProjectName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getProjectName()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Project name should accept alphanumeric characters', async () => {
    await projectCreationPage.editProjectName(generateUniqueName(100, 'alphanumericCharacters'));
    expect(await projectCreationPage.isProjectNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Project name field should accept the following special characters ~`!@#$%^&()-_=+{[}];',.", async () => {
    await projectCreationPage.editProjectName(jsonProjectsData.textInput.validSpecialCharactersNameField);
    expect(await projectCreationPage.isProjectNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test04 - Project name field should not accept the following special characters /:*?"<>|', async () => {
    expect(await projectCreationPage.isProjectNameAcceptsInvalidCharacters(jsonProjectsData.textInput.invalidSpecialCharactersNameField)).toBe(true);
  });

  it('Test05 - Verify the invalid characters error string displayed under project name field', async () => {
    await projectCreationPage.editProjectName(jsonProjectsData.textInput.invalidSpecialCharactersNameField[0]);
    expect(await projectCreationPage.getNameErrorString()).toBe(jsonProjectsData.errorMessage.unSupportedCharErrorName);
  });

  it('Test06 - Next button should get enabled once the user rectifies the invalid characters error', async() => {
    await projectCreationPage.editProjectName();
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(true);
  });
});
