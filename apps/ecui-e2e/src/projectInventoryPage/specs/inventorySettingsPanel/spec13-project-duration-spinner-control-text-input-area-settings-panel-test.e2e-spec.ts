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

describe('Project duration spinner control text input area validation', () => {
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

  it('Test01 - By default, project duration defined during the creation of project should be displayed in the settings panel', async () => {
    expect(await projectCreationPage.getProjectDuration()).toEqual(120);
  });

  it('Test02 - No error message should be displayed when the user clears the current project duration', async () => {
    await projectCreationPage.clearProjectDuration();
    expect(await projectCreationPage.isProjectDurationFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Pressing the tab key when project duration spinner control is blank should display the error message', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.isProjectDurationFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Project duration field should be inline editable', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), 0);
    expect(await projectCreationPage.getProjectDuration()).toEqual(0);
  });

  it('Test05 - If the entered project duration is zero, then the error message should be displayed as soon as the user presses the tab key', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await projectCreationPage.getDurationErrorString()).toBe(
      jsonProjectsData.errorMessage.unSupportedCharErrorProjectDuration
    ); 
  });

  it('Test06 - Clicking on the plus spinner when the current project duration is zero should rectify the error', async () => {
    currentDuration = await projectCreationPage.getProjectDuration();
    await projectCreationPage.clickPlusSpinner();
    expect(await projectCreationPage.isProjectDurationFieldBorderBottomBlue()).toBe(true);
  });

  it('Test07 - Clicking on the plus spinner when the current project duration is zero should increment the project duration by 1', async () => {
    expect(await projectCreationPage.getProjectDuration()).toEqual(currentDuration + 1);
  });

  it('Test08 - Project duration spinner should accept only up to 3 digits', async () => {
    await projectCreationPage.editProjectDuration(1234);
    expect(await projectCreationPage.getProjectDuration()).toEqual(123);
  });

  it('Test09 - If the entered project duration is greater than 120, then the error message should be displayed as soon as the user presses the tab key', async () => {
      expect(await projectCreationPage.getDurationErrorString()).toBe(
      jsonProjectsData.errorMessage.unSupportedCharErrorProjectDuration
    );
  });
});
