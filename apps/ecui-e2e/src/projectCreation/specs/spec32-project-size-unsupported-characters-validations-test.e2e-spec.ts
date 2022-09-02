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
const jsonProjectsData = require('../../projectCreation/testData/data.json');

describe("Project size allowed characters check", () => {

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

  it('Test01 - Leading and trailing spaces should be trimmed from the project size field', async () => {
    await projectCreationPage.editProjectSize(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getProjectSize()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Project size field should accept only numeric values', async () => {
    await projectCreationPage.editProjectSize(generateUniqueName(3, "numeric"));
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Project size field should not accept alphanumeric values', async () => {
    await projectCreationPage.editProjectSize(generateUniqueName(15, 'alphanumericCharacters'));
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Invalid characters error message should be displayed when the user enters invalid characters into the project size field', async () => {
    expect(await projectCreationPage.getSizeErrorString()).toBe(jsonCommon.errorString.numericInputField);
  });

  it('Test05 - Create button should be in the disabled state when there is invalid characters error in the project size field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test06 - Project size field should accept decimal value', async () => {
    await projectCreationPage.editProjectSize(jsonCommon.textInput.decimalValue);
    expect(await projectCreationPage.isProjectSizeFieldBorderBottomBlue()).toBe(true);
  });

  it('Test07 - Create button should get enabled once the user rectifies the invalid characters from project size field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it('Test08 - Project size should not accept special characters except for period symbol', async () => {
    expect(await projectCreationPage.isProjectSizeAcceptsInvalidCharacters(jsonProjectsData.textInput.invalidSpecialCharactersSizeField)).toBe(true);
  });

});