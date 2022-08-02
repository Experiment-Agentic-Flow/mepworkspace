import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { async } from 'q';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonProjectsData = require('../../projectCreation/testData/data.json');

let currentDuration: number;

describe('Project duration spinner control text input area validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.editProjectName();
    await projectCreationPage.clickNextButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, project duration should be 12 months', async () => {
    expect(await projectCreationPage.getProjectDuration()).toEqual(12);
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
    await projectCreationPage.editProjectDuration(0);
    expect(await projectCreationPage.getProjectDuration()).toEqual(0);
  });

  it('Test05 - If the entered project duration is zero, then the error message should be displayed as soon as the user presses the tab key', async () => {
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
