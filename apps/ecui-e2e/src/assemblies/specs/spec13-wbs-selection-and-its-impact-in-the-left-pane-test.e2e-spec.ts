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
import { WBSServiceUtil } from '../../serviceHelper/wbs-service-helper.util';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { SystemLevelTablePage } from '../../systemLevelTable/pages/system-level-table.page';
import { SLTGlobals } from '../../globals/system-level-table-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const createNewAssembliesUtil = new CreateNewAssembliesUtil();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsServiceUtil = new WBSServiceUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonCommon = require('../../common/testData/data.json');

describe('Validate WBS dropdown in the Add Item To Assembly Dialog', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createRequiredNoOfWBSesAndEnableTableSharing(2, 2);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(3);
    await systemLevelTablePage.getListOfOnlineWBSTablesUnsorted();
    await createNewLibraryUtil.createNewLibraryAndAssociateAllTheOnlineWBSesToIt();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the Organized By dropdown should show the list of online WBSes that are associated to the current CL', async () => {
    await addEstimateItemDialogPage.clickWBSDropdown();
    expect(await addEstimateItemDialogPage.getWBSDropdownListItems()).toEqual(SLTGlobals.onlineWBSTables);
  });

  it('Test02 - The user can select any of the online WBSes that are associated to the current CL', async () => {
    await addEstimateItemDialogPage.clickWBSDropdown();
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog()).toBe(
      jsonCommon.sampleCLAndWBSes.wbses[1]
    );
  });

  it('Test03 - Appropriate WBS tree should be loaded in the left pane when the user selects a different WBS from the WBS dropdown', async () => {
    await wbsServiceUtil.getWorkBreakdownsByWBSTypeIndex(jsonCommon.sampleCLAndWBSes.wbses[1], 1, ' - ');
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      WBSGlobals.workBreakdownsOfSpecificWBSType
    );
  });
});
