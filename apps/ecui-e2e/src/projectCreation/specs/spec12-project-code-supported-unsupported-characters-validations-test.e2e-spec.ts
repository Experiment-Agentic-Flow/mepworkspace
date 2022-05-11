import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonProjectsData = require('../../projectCreation/testData/data.json');

describe('Project code allowed characters check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.enterProjectName();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Leading and trailling spaces should be trimmed from the project code field', async () => {
    await projectCreationPage.editProjectCode(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getProjectCode()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Project code should accept alphanumeric characters', async () => {
    await projectCreationPage.editProjectCode(jsonCommon.textInput.inputAlphanumeric);
    expect(await projectCreationPage.isProjectCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Project code field should accept the following special characters ~`!@#$%^&()-_=+{[}]\;',.", async () => {
    await projectCreationPage.editProjectCode(jsonProjectsData.textInput.specialCharactersAllowedCodeField);
    expect(await projectCreationPage.isProjectCodeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test04 - Project code field should not accept the following special characters /:*?"<>|', async () => {
    expect(await projectCreationPage.isProjectCodeAcceptsInvalidCharacters(jsonProjectsData.textInput.invalidSpecialCharactersCodeField)).toBe(true);
  });

  it('Test05 - Verify the invalid characters error string displayed under project code field', async () => {
    await projectCreationPage.editProjectCode(jsonProjectsData.textInput.invalidSpecialCharactersCodeField[0]);
    expect(await projectCreationPage.getCodeErrorString()).toBe(jsonProjectsData.errorMessage.unSupportedCharErrorCode);
  });

  it('Test06 - Next button should get enabled once the user rectifies the invalid characters error', async() => {
    await projectCreationPage.editProjectCode();
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(true);
  });
});