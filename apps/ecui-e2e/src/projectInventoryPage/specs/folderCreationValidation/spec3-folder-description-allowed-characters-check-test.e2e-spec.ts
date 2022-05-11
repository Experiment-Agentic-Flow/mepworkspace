import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryGlobals } from '../../../globals/project-inventory-global';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Folder Description allowed characters check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Description field should accept alphanumeric characters', async () => {
    await projectInventoryPage.editFolderDescription(0, generateUniqueName(30, 'alphanumericCharacters'));
    expect(await projectInventoryPage.isFolderDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test02 - Duplicate descriptions should be allowed', async () => {
    await projectInventoryPage.editFolderDescription(1, ProjectInventoryGlobals.folderDescription);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderDescriptionFieldBorderBottomRed(1)).toBe(false);
  });

  it('Test03 - Description field should accept all the special characters', async () => {
    await projectInventoryPage.editFolderDescription(0, jsonCommon.textInput.specialCharacters);
    expect(await projectInventoryPage.isFolderDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test04 - Leading and trailing spaces should be trimmed from the description field', async () => {
    await projectInventoryPage.editFolderDescription(2, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.getFolderDescriptionText(2)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test05 - A folder can have single character description', async () => {
    await projectInventoryPage.editFolderDescription(3, generateUniqueName(1));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderDescriptionFieldBorderBottomRed(3)).toBe(false);
  });
});
