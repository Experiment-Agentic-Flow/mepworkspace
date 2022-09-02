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
import { AddEstimateItemDialogGlobals } from '../../globals/add-estimate-item-dialog-global';
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

describe('Blank left pane validations when none of the WBS hierarchies in a WBS table is completely defined', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 2, 0);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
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

  it('Test01 - If none of the WBS hierarchies in the selected WBS is completely defined, then the left pane should go blank', async () => {
    expect(await addEstimateItemDialogPage.isLeftPaneBlank()).toBe(true);
  });

  it('Test02 - If none of the WBS hierarchies in the selected WBS is completely defined, then the orphan CL items should not be displayed in the Right pane', async () => {
    expect(await addEstimateItemDialogPage.getCLItemCodesFromMiddlePane()).toEqual([]);
  });

  it('Test03 - Even when none of the WBS hierarchies in a WBS is completely defined, WBS header should be shown in the WBS drop down list', async () => {
    expect(await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });
});
