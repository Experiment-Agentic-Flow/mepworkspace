import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { ProjectCreationGlobals } from '../../../globals/project-creation-global';

const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();

const jsonCommon = require('../../../common/testData/data.json');

let projectLocation: string

describe('Location field fundamental checks settings panel', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    projectLocation = ProjectCreationGlobals.location;
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, location field in the settings panel should be filled in with the location defined during the creation of project', async () => {
    expect(await projectCreationPage.getLocation()).toBe(projectLocation);
  });

  it('Test02 - Make sure that the location is an optional field', async () => {
    await projectCreationPage.clearLocation();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isLocationFieldBorderBottomRed()).toBe(false);
  });

  it('Test03 - Location field has to accept only upto 256 characters', async () => {
    await projectCreationPage.editLocation(generateUniqueName(256));
    expect(await projectCreationPage.isLocationFieldBorderBottomBlue()).toBe(true);
  });

  it('Test04 - Location field must be no more than 256 characters', async () => {
    await projectCreationPage.editLocation(generateUniqueName(265));
    expect(await projectCreationPage.isLocationFieldBorderBottomRed()).toBe(true);
  });

  it('Test05 - As soon as the number of characters exceeds 256, max length error message should be displayed under the Location field', async () => {
    expect(await projectCreationPage.getLocationErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it('Test06 - As soon as the user clears the 257th character, max length error message should disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isLocationFieldBorderBottomBlue()).toBe(true);
  });
});
