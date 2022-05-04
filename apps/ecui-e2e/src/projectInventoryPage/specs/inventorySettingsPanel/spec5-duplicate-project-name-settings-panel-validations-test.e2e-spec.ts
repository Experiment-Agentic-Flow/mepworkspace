import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../../../projectCreation/pages/project-creation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { ProjectGlobals } from '../../../globals/project-landing-page-globals';
import { ProjectLandingPage } from '../../../projectLandingPage/pages/project-landing.page';

const leftNavigationPage = new LeftNavigationPage();
const createProjectUtil = new CreateProjectUtil();
const projectInventoryPage = new ProjectInventoryPage();
const projectLandingPage = new ProjectLandingPage();

describe('Gear Panel Project name duplicate check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.getTheNameOfAnyExistingProject();
    await createProjectUtil.createNewProject();
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Make sure that the duplicate project name is accepted in project name field', async () => {
    await projectInventoryPage.enterProjectNameGearPanel(ProjectGlobals.existingProjectName);
    expect(await projectInventoryPage.isProjectNameFieldBorderBottomRedGearPanel()).toBe(false);
  });
});
