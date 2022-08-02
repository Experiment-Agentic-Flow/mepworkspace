import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { generateUniqueName } from '../../../common/utils/name-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Gear Panel Project name max length validations', () => {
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

  it('Test01 - Project name field has to accept upto 150 characters', async () => {
    await projectInventoryPage.enterProjectNameGearPanel(generateUniqueName(150));
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test02 - Project name field must be no more than 150 characters long', async () => {
    await projectInventoryPage.enterProjectNameGearPanel(generateUniqueName(151));
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test03 - Verify the max length error string for Project name field', async () => {
    expect(await projectInventoryPage.getProjectNameErrorStringGearPanel()).toBe(
      jsonCommon.errorString.maxLength150char
    );
  });

  it('Test04 - On clearing the 151st character max length error message has to disappear in the Project name field', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(projectInventoryPage.isProjectNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });
});
