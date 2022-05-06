import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { generateUniqueName } from '../../../common/utils/name-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonProjectInventoryPage = require('../../testData/data.json');

describe('Folder name min & max length validations - Add folder dialog', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickAddButton();
    await projectInventoryPage.selectAnOptionFromAddDropBox(jsonProjectInventoryPage.addDropDownListItems[0]);
  });

  afterAll(async () => {
    await projectInventoryPage.clickCancelButtonAddFolderDialog();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Make sure that the folder name has no minimum length restrictions', async () => {
    await projectInventoryPage.enterFolderNameAddFolderDialog(generateUniqueName(1));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomRedAddFolderDialog()).toBe(false);
  });

  it('Test02 - Folder name text input field has to accept upto 256 characters', async () => {
    await projectInventoryPage.editFolderNameAddFolderDialog(generateUniqueName(256));
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomBlueAddFolderDialog()).toBe(true);
  });

  it('Test03 - Folder name text input field must be no more than 256 characters', async () => {
    await projectInventoryPage.editFolderNameAddFolderDialog(generateUniqueName(257));
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomRedAddFolderDialog()).toBe(true);
  });

  it('Test04 - Verify the max length error string displayed under folder name text input field', async () => {
    expect(await projectInventoryPage.getFolderNameErrorStringAddFolderDialog()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it('Test05 - Create button should be in the disabled state when there is max length error in the folder name text input field', async () => {
    expect(await projectInventoryPage.isCreateButtonEnabledAddFolderDialog()).toBe(false);
  });

  it('Test06 - Tabbing away from the folder name text input field should not get rid of the max length error message', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomRedAddFolderDialog()).toBe(true);
  });

  it('Test07 - On clearing the 257th character, max length error message has to disappear', async () => {
    await projectInventoryPage.clickFolderNameTextInputFieldAddFolderDialog()
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomBlueAddFolderDialog()).toBe(true);
  });

  it('Test07 - Create button should get enabled once the user rectifies the max length error', async () => {
    expect(await projectInventoryPage.isCreateButtonEnabledAddFolderDialog()).toBe(true);
  });

});