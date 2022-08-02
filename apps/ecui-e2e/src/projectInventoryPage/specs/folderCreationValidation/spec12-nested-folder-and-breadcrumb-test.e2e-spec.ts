import { async } from 'q';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateProjectUtil } from '../../../projectCreation/utils/create-project-helper.util';
import { FolderNavigationUtil } from '../../utils/folder-navigation-helper.util';
import { CreateFolderUtil } from '../../utils/create-folder-helper.util';
import { ProjectInventoryPage } from '../../pages/project-inventory.page';

const leftNavigationPage = new LeftNavigationPage();
const createProjectUtil = new CreateProjectUtil();
const folderNavigationUtil = new FolderNavigationUtil();
const createFolderUtil = new CreateFolderUtil();
const projectInventoryPage = new ProjectInventoryPage();

let initialFolderPath: string[];
let folderPath1: string[];
let folderPath2: string[];

const jsonProjectInventoryPage = require('../../testData/data.json');

describe('Validate Nested Folders and Breadcrumbs', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectProjectsFromLeftNav();
    await createProjectUtil.createNewProject();
    initialFolderPath = await projectInventoryPage.getFolderPathFromBreadcrumb();
  });

  afterAll(async () => {
    await leftNavigationPage.selectProjectsFromLeftNav();
  });

  it('Test01 - Breadcrumb trail should grow as the user dives deeper in into the folders', async () => {
    await folderNavigationUtil.navigateToFolderByName(jsonProjectInventoryPage.listOfDefaultFolders[3]);
    folderPath1 = await projectInventoryPage.getFolderPathFromBreadcrumb();
    expect(await folderPath1.length).toEqual(initialFolderPath.length + 1);
  });

  it('Test02 - The user can have nested folders under a project', async () => {
    await createFolderUtil.createNewFolder(jsonProjectInventoryPage.listOfDefaultFolders[3]);
    await folderNavigationUtil.navigateToFolderByName(jsonProjectInventoryPage.listOfDefaultFolders[3]);
    folderPath1 = await projectInventoryPage.getFolderPathFromBreadcrumb();
    expect(await folderPath1.length).toEqual(4);
  });

  it('Test03 - Nested folders can be of the same name', async () => {
    expect(await folderPath1[2]).toBe(folderPath1[3]);
  });

  it('Test04 - Clicking on a breadcrumb should take back the user to the corresponding page', async () => {
    await projectInventoryPage.clickProjectNameBreadCrumb();
    expect(await projectInventoryPage.getListOfFoldersInAPage()).toEqual(
        jsonProjectInventoryPage.listOfDefaultFolders
      );
  });

  it('Test05 - Folders with same name can exist across two different folder path', async () => {
    await folderNavigationUtil.navigateToFolderByName(jsonProjectInventoryPage.listOfDefaultFolders[1]);
    await createFolderUtil.createNewFolder(jsonProjectInventoryPage.listOfDefaultFolders[3]);
    await folderNavigationUtil.navigateToFolderByName(jsonProjectInventoryPage.listOfDefaultFolders[3]);
    folderPath2 = await projectInventoryPage.getFolderPathFromBreadcrumb();
    expect(await folderPath1[3]).toBe(await folderPath2[3]);
  });
});
