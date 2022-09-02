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

let architectName: string

describe('Architect text input field fundamental check settings panel', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    architectName = ProjectCreationGlobals.architectName;
    await projectInventoryPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - By default, architect field in the settings panel should be filled in with the name of the architect defined during the creation of project', async () => {
    expect(await projectCreationPage.getArchitectName()).toBe(architectName);
  });
});
