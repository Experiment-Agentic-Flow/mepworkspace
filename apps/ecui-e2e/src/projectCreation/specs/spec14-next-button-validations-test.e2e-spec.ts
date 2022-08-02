import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

const jsonProjectsData = require('../../projectCreation/testData/data.json');

describe('Next button validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, next button should be in the disabled state', async () => {
    expect(await projectCreationPage.isNextButtonEnabled()).toBe(false);
  });

  it('Test02 - Clicking the next button should take the user to project creation wizard 2', async () => {
    await projectCreationPage.enterProjectName();
    await projectCreationPage.clickNextButton();
    expect(await projectCreationPage.getProjectCreationWizardTitle()).toBe(jsonProjectsData.wizardTitle.projectCreationWizard2);
  });

});