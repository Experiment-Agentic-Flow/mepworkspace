import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { WBSServiceUtil } from '../../serviceHelper/wbs-service-helper.util';
import { AddEstimateItemDialogGlobals } from '../../globals/add-estimate-item-dialog-global';

const createAssemblyPage = new CreateAssemblyPage();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const wbsServiceUtil = new WBSServiceUtil();

describe('Verify the default setup of Add Item To Assembly Dialog', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 1, 1);
    await createNewLibraryUtil.createNewCLWithCLItems(WBSGlobals.wbsName, 2, 1, 2);
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking into the item field should show Add Item to Assembly dialog', async () => {
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    expect(await addEstimateItemDialogPage.isAddDialogDisplayed()).toBe(true);
  });

  it('Test02 - By default, add button in the Add Item to Assembly dialog should be in the disabled state', async () => {
    expect(await addEstimateItemDialogPage.isAddButtonEnabled()).toBe(false);
  });

  it('Test03 - By default, cancel button should be in the enabled state', async () => {
    expect(await addEstimateItemDialogPage.isCancelButtonEnabled()).toBe(true);
  });

  it('Test04 - In the left pane, appropriate WBS tree should be populated', async () => {
    await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog();
    await wbsServiceUtil.getWorkBreakdownsByWBSTypeIndex(
      AddEstimateItemDialogGlobals.selectedWBSDropdownValue,
      1,
      ' - '
    );
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      WBSGlobals.workBreakdownsOfSpecificWBSType
    );
  });

  it('Test05 - In the left pane, WBS tree should be in the collapsed state by default', async () => {
    expect(await addEstimateItemDialogPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });

  it('Test06 - The right pane should be blank by default', async () => {
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });
});
