import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();

describe('Folder Description field max length check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Description can be 150 characters long', async () => {
    await projectInventoryPage.editFolderDescription(0, generateUniqueName(200));
    expect(await projectInventoryPage.hasKeystrokeStoppedUponReachingMaxLengthPlusOneCharInFolderDescription()).toBe(
      true
    );
  });

  it('Test02 - No max length error should be displayed under the description field when the max length is reached', async () => {
    expect(await projectInventoryPage.isFolderDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });
});
