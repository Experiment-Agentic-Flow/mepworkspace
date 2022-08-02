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

let nameDefinedDuringProjectCreation: string

describe('Gear panel Blank Project name validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    nameDefinedDuringProjectCreation = ProjectCreationGlobals.projectName
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, the name field in the settings panel should be populated with the name of the project defined during the creation process', async () => {
    expect(await projectInventoryPage.getProjectNameGearPanel()).toBe(nameDefinedDuringProjectCreation);
  });

  it('Test02 - Clicking on the project name field should change to display its edit status', async () => {
    await projectInventoryPage.clickProjectNameFieldGearPanel();
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test03 - Upon clearing the Project name no error message should be displayed', async () => {
    await projectInventoryPage.clearProjectNameGearPanel();
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it('Test04 - The user should not be allowed to tab away from the project name field by leaving it blank', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test05 - Verify the required field error string displayed under the project name field in the gear panel', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await projectInventoryPage.getProjectNameErrorStringGearPanel()).toBe(jsonCommon.errorString.requiredField);
  });

  it('Test06 - The user should be allowed to access other components in the gear panel when there is an error in the Project name field', async () => {
    const projectSize = await generateUniqueName(3, 'numeric')
    await projectCreationPage.editProjectSize(projectSize);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getProjectSize()).toBe(projectSize);
  });

  it('Test07 - The required field error message which is already there in the project name field should not vanish when the user tries to access other components in the settings panel', async () => {
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it('Test08 - Previous valid entry should be retained on re-opening the settings panel after clicking away/tabbing out from the settings panel when the Project name field is empty', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ESCAPE);
      await projectInventoryPage.clickGearIcon();
    expect(await projectInventoryPage.getProjectNameGearPanel()).toBe(ProjectCreationGlobals.projectName);
  });
});
