import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonProjectsData = require('../../projectCreation/testData/data.json');

describe('Project type dropdown validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.enterProjectName();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Project type drop down field should be empty by default', async () => {
    expect(await projectCreationPage.getProjectType()).toBe('');
  });

  it('Test02 - Verify the project type dropdown list items', async () => {
    await projectCreationPage.clickProjectTypeCombobox();
    expect(await projectCreationPage.getProjectTypeDropdownListItems()).toEqual(
      jsonProjectsData.projectType.listOfProjectTypes
    );
  });

  it('Test03 - The user should be able to select a project type', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    expect(await projectCreationPage.getProjectType()).toBe(jsonProjectsData.projectType.listOfProjectTypes[1]);
  });

  it('Test04 - The user should be allowed to reset the project type', async () => {
    await projectCreationPage.clickProjectTypeCombobox();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(await projectCreationPage.getProjectType()).toBe(jsonProjectsData.projectType.listOfProjectTypes[0]);
  });
});
