import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { ProjectCreationGlobals } from '../../../globals/project-creation-global';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('Project Inventory page fundamental checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - The project inventory breadcrumb should contain the name of the current project', async () => {
    expect(projectInventoryPage.getProjectNameInBreadCrumb()).toEqual(ProjectCreationGlobals.projectName.toUpperCase());
  });

  it('Test02 - The Project Inventory page should contain 4 default folders "Associated Docs", "Drawings Specs", "Estimates" and "Models"', async () => {
    expect(await projectInventoryPage.getListOfFoldersInAPage()).toEqual(
      jsonProjectInventoryPage.listOfDefaultFolders
    );
  });

  it('Test03 - By default, description of each folder listed in the project inventory page should be empty', async () => {
    expect(await projectInventoryPage.isDescriptionBlankForAllTheAvailableFoldersInAPage()).toBe(true);
  });
});
