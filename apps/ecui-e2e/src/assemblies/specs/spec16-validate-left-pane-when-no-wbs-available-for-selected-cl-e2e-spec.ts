import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const itemsPage = new ItemsPage();

describe('Validate left pane when there are no work breakdowns associated for the selected CL', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - If there are no WBS available for the selected CL, then the WBS dropdown should be populated with No WBS Availabe', async () => {
    expect(await addEstimateItemDialogPage.isNoWBSAvailableWatermarkDisplayedInTheSelectedDropdown()).toBe(true);
  });

  it('Test02 - If there are no WBS available for the selected CL, then the left should go blank', async () => {
    expect(await addEstimateItemDialogPage.isLeftPaneBlank()).toBe(true);
  });

  it('Test03 - Orphan CL items should be displayed in the right pane when there are no WBS available for the selected CL', async () => {
    expect(await addEstimateItemDialogPage.getCLItemCodesFromMiddlePane()).toEqual([ItemsPageGlobals.itemCode]);
  });
});
