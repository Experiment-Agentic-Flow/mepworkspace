import { browser, protractor } from 'protractor';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { FolderNavigationUtil } from '../../utils/folder-navigation-helper.util';
import { ProjectInventoryGlobals } from '../../../globals/project-inventory-global';
import { UserProfilePage } from '../../../userProfile/pages/user-profile.page';
import { UserProfileGlobals } from '../../../globals/user-profile-global';
import { CreateFolderUtil } from '../../utils/create-folder-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const projectInventoryPage = new ProjectInventoryPage();
const createProjectUtil = new CreateProjectUtil();
const folderNavigationUtil = new FolderNavigationUtil();
const userProfilePage = new UserProfilePage();
const createFolderUtil = new CreateFolderUtil();

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('New folder fundamental checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    await createFolderUtil.createNewFolder();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - The description of the newly added folder should be blank', async () => {
    expect(await projectInventoryPage.getFolderDescriptionText(4)).toBe("");
  });

  it('Test02 - The name of the user who created the new folder should be populated in the Last Modified By field', async () => {
    await userProfilePage.getUserName();
    expect(await projectInventoryPage.getLastModifiedByValueOfAFolderByItsName(ProjectInventoryGlobals.folderName)).toBe(UserProfileGlobals.userName);
  });

  it('Test03 - By default, the newly created folder should not contain any sub-folders', async () => {
    await folderNavigationUtil.navigateToFolderByName(ProjectInventoryGlobals.folderName);
    expect(await projectInventoryPage.getListOfFoldersInAPage()).toEqual([]);
  });

});
