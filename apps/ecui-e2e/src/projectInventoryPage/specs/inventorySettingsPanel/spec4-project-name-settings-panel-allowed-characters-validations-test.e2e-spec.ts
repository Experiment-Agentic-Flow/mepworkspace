import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { ProjectCreationGlobals } from '../../../globals/project-creation-global';
import { generateUniqueName } from '../../../common/utils/name-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonCommon = require('../../../common/testData/data.json');
const jsonProjectsData = require('../../../projectCreation/testData/data.json');

describe('Gear Panel Project name allowed characters check', () => {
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
    await projectInventoryPage.clickGearIcon();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the Project name field', async () => {
    await projectInventoryPage.enterProjectNameGearPanel(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.getProjectNameGearPanel()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Project name field should accept alphanumeric characters', async () => {
    await projectInventoryPage.clearProjectNameGearPanel();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(35, 'alphanumeric'));
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it("Test03 - Project name field should accept the following special characters ~`!@#$%^&()-_=+{[}];',.", async () => {
    await projectInventoryPage.enterProjectNameGearPanel(jsonProjectsData.textInput.validSpecialCharactersNameField);
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test04 - Project name field should not accept the following special characters /:*?"<>|', async () => {
    expect(
      await projectInventoryPage.isProjectNameAcceptsInvalidCharactersGearPanel(
        jsonProjectsData.textInput.invalidSpecialCharactersNameField
      )
    ).toBe(true);
  });

  it('Test05 - Verify the invalid characters error string displayed under project name field', async () => {
    await projectInventoryPage.enterProjectNameGearPanel(
      jsonProjectsData.textInput.invalidSpecialCharactersNameField[0]
    );
    expect(await projectInventoryPage.getProjectNameErrorStringGearPanel()).toBe(
      jsonProjectsData.errorMessage.unSupportedCharErrorName
    );
  });
});
