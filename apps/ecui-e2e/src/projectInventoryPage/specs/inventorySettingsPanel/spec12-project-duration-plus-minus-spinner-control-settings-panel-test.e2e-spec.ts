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

let currentDuration: number;

describe('Plus minus spinner control check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject(12);
    await projectInventoryPage.clickGearIcon();

  });

  afterAll(async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ESCAPE);
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - If the current project duration is less than or equal to 12, then clicking on the minus spinner should decrement the duration by 1 month', async () => {
    currentDuration = await projectCreationPage.getProjectDuration();
    await projectCreationPage.clickMinusSpinner();
    expect(await projectCreationPage.getProjectDuration()).toEqual(currentDuration - 1);
  });

  it('Test02 - If the current project duration is less than 12, then clicking on the plus spinner should increment the duration by 1 month', async () => {
    currentDuration = await projectCreationPage.getProjectDuration();
    await projectCreationPage.clickPlusSpinner();
    expect(await projectCreationPage.getProjectDuration()).toEqual(currentDuration + 1);
  });

  it('Test03 - If the current project duration is greater than 12, then clicking on the plus spinner should increment the duration by 12 months', async () => {
    currentDuration = await projectCreationPage.getProjectDuration();
    await projectCreationPage.clickPlusSpinner();
    expect(await projectCreationPage.getProjectDuration()).toEqual(currentDuration + 12);
  });

  it('Test04 - If the current project duration is greater than 12, then clicking on the minus spinner should decrement the duration by 12 months', async () => {
    currentDuration = await projectCreationPage.getProjectDuration();
    await projectCreationPage.clickMinusSpinner();
    expect(await projectCreationPage.getProjectDuration()).toEqual(currentDuration - 12);
  });

  it('Test05 - If the user tries to increment the project duration over 120 months by clicking on the plus spinner, then "This field must be a number from 1 to 120" error string should be displayed', async () => {
    await projectCreationPage.editProjectDuration(120);
    await projectCreationPage.clickPlusSpinner();
    expect(await projectCreationPage.getDurationErrorString()).toBe(jsonProjectsData.errorMessage.unSupportedCharErrorProjectDuration);
  });

  it('Test06 - Clicking on the minus spinner when there is max limit reached error in the spinner control should decrement the project duration by 12 months from the current value', async () => {
    currentDuration = await projectCreationPage.getProjectDuration();
    await projectCreationPage.clickMinusSpinner();
    expect(await projectCreationPage.getProjectDuration()).toEqual(currentDuration - 12);
  });

  it('Test07 - Clicking on the minus spinner when there is max limit reached error in the spinner control should rectify the error', async () => {
   expect(await projectCreationPage.isProjectDurationFieldBorderBottomBlue()).toBe(true);
  });

  it('Test08 - If the current project duration is one month, then the user should not be allowed to decrement the duration further by clicking on the minus spinner', async () => {
    await projectCreationPage.editProjectDuration(1);
    await projectCreationPage.clickMinusSpinner();
    expect(await projectCreationPage.getProjectDuration()).toEqual(1);
  });
});
