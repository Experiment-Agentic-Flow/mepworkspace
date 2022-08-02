import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { generateUniqueName } from '../../../common/utils/name-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonProjectInventoryPage = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe('Folder name allowed characters check', () => {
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

  it('Test01 - Leading and trailing spaces should be trimmed from the folder name field', async () => {
    await projectInventoryPage.enterFolderNameAddFolderDialog(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.getFolderNameInputTextAddFolderDialog()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Folder name should accept alphanumeric characters', async () => {
    await projectInventoryPage.editFolderNameAddFolderDialog(generateUniqueName(50, 'alphanumericCharacters'));
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomBlueAddFolderDialog()).toBe(true);
  });

  it("Test03 - Folder name should accept following special characters ~`!@#$%^()-_=+{[}];',", async () => {
    await projectInventoryPage.editFolderNameAddFolderDialog(jsonProjectInventoryPage.textInput.validSpecialCharactersFolderName);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomBlueAddFolderDialog()).toBe(true);
  });

  it('Test04 - Folder name should not accept following special characters :/?\|*<>"', async () => {
    expect(await projectInventoryPage.isFolderNameAcceptsInvalidCharactersAddFolderDialog(jsonProjectInventoryPage.textInput.invalidSpecialCharactersFolderName)).toBe(true);
  });

  it('Test05 - Verify the invalid characters error string displayed under folder name field', async () => {
    await projectInventoryPage.editFolderNameAddFolderDialog(jsonProjectInventoryPage.textInput.invalidSpecialCharactersFolderName[0]);
    expect(await projectInventoryPage.getFolderNameErrorStringAddFolderDialog()).toBe(jsonProjectInventoryPage.errorString.unsupportedCharFolderName);
  });

  it('Test06 - Create button should get enabled once the user rectifies the invalid characters error', async() => {
    await projectInventoryPage.editFolderNameAddFolderDialog();
    expect(await projectInventoryPage.isCreateButtonEnabledAddFolderDialog()).toBe(true);
  });
});
