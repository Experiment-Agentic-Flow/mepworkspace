import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { NavigateToCLUtil } from '../../costLibraryCards/utils/navigation-helper.util';

const itemsPage = new ItemsPage();
const assembliesPage = new AssembliesPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonAssemblyData = require('../testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

describe('Validate Assemblies and Items radio buttons', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to switch to assemblies page by clicking on the assemblies radio button', async () => {
    await assembliesPage.clickAssembliesRadioButton();
    expect(await assembliesPage.getAssembliesTableColumnHeaders()).toEqual(jsonAssemblyData.columnHeaders);
  });

  it('Test02 - The user should be able to switch back to items page by clicking on the items radio button', async () => {
    await assembliesPage.clickItemsRadioButton();
    expect(await itemsPage.getItemsTableColumnHeaders()).toEqual(jsonItems.expectedText.columnHeaders);
  });
});
