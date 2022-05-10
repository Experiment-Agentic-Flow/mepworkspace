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

describe('Client Address text input field field fundamental checks', () => {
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

  it('Test01 - By default, client address should be blank', async () => {
    expect(await projectCreationPage.getClientAddress()).toBe('');
  });

  it('Test02 - Make sure that the client address is an optional field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isClientAddressFieldBorderBottomRed()).toBe(false);
  });

  it('Test03 - Client Address field has to accept upto 256 characters', async () => {
    await projectCreationPage.editClientAddress(generateUniqueName(256));
    expect(await projectCreationPage.isClientAddressFieldBorderBottomBlue()).toBe(true);
  });

  it('Test04 - Client Address field must be no more than 256 characters', async () => {
    await projectCreationPage.editClientAddress(generateUniqueName(265));
    expect(await projectCreationPage.isClientAddressFieldBorderBottomRed()).toBe(true);
  });

  it('Test05 - As soon as the number of characters exceeds 256, max length error message should be displayed under the Client Address field', async () => {
    expect(await projectCreationPage.getClientAddressErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it('Test06 - Create button should be in the disabled state when there is max length error in the Client Address field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test07 - As soon as the user clears the 257th character, max length error message should disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isClientAddressFieldBorderBottomBlue()).toBe(true);
  });

  it('Test08 - Create button should get enabled once the user rectifies the max length error in the Client Address field', async () => {
    expect(await projectCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
