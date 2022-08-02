import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Architect field max length validation settings panel', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Architect field has to accept only upto 256 characters', async () => {
    await projectCreationPage.editArchitectName(generateUniqueName(256));
    expect(await projectCreationPage.isArchitectNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test02 - Architect field must be no more than 256 characters', async () => {
    await projectCreationPage.editArchitectName(generateUniqueName(265));
    expect(await projectCreationPage.isArchitectNameFieldBorderBottomRed()).toBe(true);
  });

  it('Test03 - As soon as the number of characters exceeds 256, max length error message should be displayed under the architect field', async () => {
    expect(await projectInventoryPage.getArchitectErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it('Test04 - As soon as the user clears the 257th character, max length error message should disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isArchitectNameFieldBorderBottomBlue()).toBe(true);
  });
});
