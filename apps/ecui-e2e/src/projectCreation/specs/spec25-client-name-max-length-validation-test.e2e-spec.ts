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

describe('Client name text input field max length validation', () => {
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

  it('Test01 - Client name field has to accept only upto 256 characters', async () => {
    await projectCreationPage.editClientName(generateUniqueName(256));
    expect(await projectCreationPage.isClientNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Client name field must be no more than 256 characters', async () => {
    await projectCreationPage.editClientName(generateUniqueName(265));
    expect(await projectCreationPage.isClientNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - As soon as the number of characters exceeds 256, max length error message should be displayed under the client name field', async () => {
    expect(await projectCreationPage.getClientErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it('Test04 - Create button should be in the disabled state when there is max length error in the client name field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test05 - As soon as the user clears the 257th character, max length error message should disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isClientNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test06 - Create button should get enabled once the user rectifies the max length error in the client name field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
