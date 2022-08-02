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

describe('Gear Panel Client address field fundamental checks', () => {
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

  it('Test01 - By default, Client address field value populated from the project creation', async () => {
    expect(await projectCreationPage.getClientAddress()).toBe(ProjectCreationGlobals.clientAddress);
  });

  it('Test02 - Make sure that the ClientAddress is an optional field', async () => {
    await projectCreationPage.clearClientAddress();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isClientAddressFieldBorderBottomBlue()).toBe(false);
  });

  it('Test03 - ClientAddress field has to accept only upto 256 characters', async () => {
    await projectCreationPage.enterClientAddress(generateUniqueName(256));
    expect(await projectCreationPage.isClientAddressFieldBorderBottomBlue()).toBe(true);
  });

  it('Test04 - ClientAddress field must be no more than 256 characters', async () => {
    await projectCreationPage.enterClientAddress(generateUniqueName(265));
    expect(await projectCreationPage.isClientAddressFieldBorderBottomRed()).toBe(true);
  });

  it('Test05 - As soon as the number of characters exceeds 256, max length error message should be displayed under the ClientAddress field', async () => {
    expect(await projectCreationPage.getClientAddressErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it('Test06 - As soon as the user clears the 257th character, max length error message should disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await projectCreationPage.isClientAddressFieldBorderBottomBlue()).toBe(true);
  });
});
