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
const jsonProjectsData = require('../testData/data.json');

describe('Architect allowed characters check', () => {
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

  it('Test01 - Leading and trailing spaces should be trimmed from the architect name field', async () => {
    await projectCreationPage.editArchitectName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getArchitectName()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Architect name should accept alphanumeric characters', async () => {
    await projectCreationPage.editArchitectName(generateUniqueName(100, 'alphanumericCharacters'));
    expect(await projectCreationPage.isArchitectNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Architect name field should not accept the following special characters ^{}|"<>/', async () => {
    expect(
      await projectCreationPage.isArchitectNameAcceptsInvalidCharacters(
        jsonProjectsData.textInput.invalidSpecialCharactersArchitectField
      )
    ).toBe(true);
  });

  it('Test04 - Verify the invalid characters error string displayed under architect name field', async () => {
    expect(await projectCreationPage.getArchitectErrorString()).toBe(
      jsonProjectsData.errorMessage.unSupportedCharErrorCode
    );
  });

  it("Test05 - Architect name field should accept the special characters such as -'._ +!@#$%&*;:,?=~()[]", async () => {
    await projectCreationPage.editArchitectName(jsonProjectsData.textInput.validSpecialCharactersArchitectField);
    expect(await projectCreationPage.isArchitectNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test06 - Create button should get enabled once the user rectifies the invalid characters error', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(true);
  });
});
