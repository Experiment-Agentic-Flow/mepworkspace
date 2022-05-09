import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { ProjectCreationGlobals } from '../../../globals/project-creation-global';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { ProjectGlobals } from '../../../globals/project-landing-page-globals';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonCommon = require('../../../common/testData/data.json');
const jsonProjectsData = require('../../../projectCreation/testData/data.json');

describe('Client name text input field max length validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ESCAPE);
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Client name field has to accept only upto 256 characters', async () => {
    await projectCreationPage.enterClientName(generateUniqueName(256));
    expect(await projectCreationPage.isClientNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Client name field must be no more than 256 characters', async () => {
    await projectCreationPage.enterClientName(generateUniqueName(265));
    expect(await projectCreationPage.isClientNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - As soon as the number of characters exceeds 256, max length error message should be displayed under the client name field', async () => {
    expect(await projectCreationPage.getClientErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it('Test04 - As soon as the user clears the 257th character, max length error message should disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isClientNameFieldBorderBottomBlue()).toBe(true);
  });
});
