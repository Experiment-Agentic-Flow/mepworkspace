import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { RemoveCostCenterOrWBS } from '../../itemsPage/utils/remove-cost-center-wbs-chip-from-settings-panel-of-a-library-helper.util';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { NavigateToCLUtil } from '../../costLibraryCards/utils/navigation-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const removeCostCenterOrWBS = new RemoveCostCenterOrWBS();
const navigateToCLUtil = new NavigateToCLUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

describe('Deleted WBS and its impact in the WBS dropdown', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 3, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await removeCostCenterOrWBS.removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(WBSGlobals.wbsName);
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Organized By dropdown list should not contain WBS removed from the settings cog of the current Cost Library', async () => {
    expect(await addEstimateItemDialogPage.isNoWBSAvailableWatermarkDisplayedInTheSelectedDropdown()).toBe(true);
  });
});
