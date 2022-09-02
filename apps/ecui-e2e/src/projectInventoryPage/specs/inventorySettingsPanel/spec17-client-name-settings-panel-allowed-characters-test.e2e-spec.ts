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

describe('Client name allowed characters check', () => {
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

  it('Test01 - Leading and trailing spaces should be trimmed from the client name field', async () => {
    await projectCreationPage.editClientName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getClientName()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Client name should accept alphanumeric characters', async () => {
    await projectCreationPage.enterClientName(generateUniqueName(100, 'alphanumericCharacters'));
    expect(await projectCreationPage.isClientNameFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Client name field should not accept the following special characters ^{}|"<>/', async () => {
    expect(
      await projectCreationPage.isClientNameAcceptsInvalidCharacters(
        jsonProjectsData.textInput.invalidSpecialCharactersArchitectField
      )
    ).toBe(true);
  });

  it('Test04 - Verify the invalid characters error string displayed under client name field', async () => {
    expect(await projectCreationPage.getClientErrorString()).toBe(
      jsonProjectsData.errorMessage.unSupportedCharErrorCliient_ArchitectName
    );
  });

  it("Test05 - Client name field should accept the special characters such as -'._ +!@#$%&*;:,?=~()[]", async () => {
    await projectCreationPage.editClientName(
      jsonProjectsData.textInput.validSpecialCharactersArchitectField
    );
    expect(await projectCreationPage.isClientNameFieldBorderBottomBlue()).toBe(true);
  });
});
