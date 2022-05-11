import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectCreationPage } from '../pages/project-creation.page';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';

const projectLandingPage = new ProjectLandingPage();
const leftNavigationPage = new LeftNavigationPage();
const projectCreationPage = new ProjectCreationPage();

let clientAddress: string;

describe('Based on the selected client, address should be populated', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.enterProjectNameAndClickNextButton();
    await projectCreationPage.editClientName();
  });

  beforeEach(async () => {
    await projectCreationPage.editClientAddress();
    clientAddress = ProjectCreationGlobals.clientAddress;
    await projectCreationPage.clickEscButton();
    await projectLandingPage.clickCreateProjectButton();
    await projectCreationPage.enterProjectNameAndClickNextButton();
    await projectCreationPage.selectAClientNameFromClientNamesList(ProjectCreationGlobals.clientName);
  });

  afterAll(async () => {
    await projectCreationPage.clickEscButton();
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Based on the selected client, the client address should be automatically filled into the client address field', async () => {
    expect(await projectCreationPage.getClientAddress()).toBe(clientAddress);
  });

  it('Test02 - The user should be able to update the current address of the selected client', async () => {
    expect(await projectCreationPage.getClientAddress()).toBe(clientAddress);
  });
});
