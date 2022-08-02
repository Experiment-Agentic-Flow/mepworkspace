import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectCreationGlobals } from '../../../globals/project-creation-global';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('Duplicate folder name check', () => {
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

  it('Test01 - Make sure that the duplicate folder name error message is not displayed until the user tabs away from the folder name text input field', async () => {
    await projectInventoryPage.enterFolderNameAddFolderDialog(jsonProjectInventoryPage.listOfDefaultFolders[3]);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomBlueAddFolderDialog()).toBe(true);
  });

  it('Test02 - Duplicate check has to be made as soon as the user tabs away from the folder name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomRedAddFolderDialog()).toBe(true);
  });

  it('Test03 - Verify the duplicate folder name error message displayed under the folder name text input field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectInventoryPage.getFolderNameErrorStringAddFolderDialog()).toBe(
      jsonProjectInventoryPage.errorString.duplicateFolderName
    );
  });

  it('Test04 - Create button should be in the disabled state when there is duplicate folder name error in the folder name text input field', async () => {
    expect(await projectInventoryPage.isCreateButtonEnabledAddFolderDialog()).toBe(false);
  });

  it('Test05 - Folder name text input field should be case insensitive', async () => {
    await projectInventoryPage.editFolderNameAddFolderDialog(jsonProjectInventoryPage.listOfDefaultFolders[3].toLocaleUpperCase());
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomRedAddFolderDialog()).toBe(true);
  });

  it('Test06 - The folder name can be the same as the project name', async () => {
    await projectInventoryPage.editFolderNameAddFolderDialog(ProjectCreationGlobals.projectName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isFolderNameFieldBorderBottomRedAddFolderDialog()).toBe(false);
  });

  it('Test07 - Create button should get enabled once the user rectifies the duplicate folder name error', async () => {
    expect(await projectInventoryPage.isCreateButtonEnabledAddFolderDialog()).toBe(true);
  });
});
