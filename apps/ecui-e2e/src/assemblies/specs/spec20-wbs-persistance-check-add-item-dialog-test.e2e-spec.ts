import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateNewLibraryUtil } from '../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AssembliesPage } from '../pages/assemblies.page';
import { CreateAssemblyPage } from '../pages/createAssembly.page';
import { DeleteAllLibrariesUtil } from '../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { AddEstimateItemDialogPage } from '../../estimateGrid/pages/add-item-to-estimate-dialog.page';
import { UserProfilePage } from '../../userProfile/pages/user-profile.page';
import { NavigateToCLUtil } from '../../costLibraryCards/utils/navigation-helper.util';
import { CreateNewWBSUtil } from '../../wbsCreationWizard/utils/create-wbs-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { CreateNewAssembliesUtil } from '../utils/create-assemblies-helper.util';

const assembliesPage = new AssembliesPage();
const createAssemblyPage = new CreateAssemblyPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const userProfilePage = new UserProfilePage();
const navigateToCLUtil = new NavigateToCLUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewAssembliesUtil = new CreateNewAssembliesUtil();
 
const jsonCommon = require('../../common/testData/data.json');

describe('Add Item dialog persistance check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 1, 1);
    await createNewLibraryUtil.createNewLibraryAndAssociateAllTheOnlineWBSesToIt();
    await createNewAssembliesUtil.createNewAssembly();
    await createAssemblyPage.clickAddMemberButton();
    await createAssemblyPage.selectItemFromAddMemberDropDown();
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(WBSGlobals.wbsName);
    await addEstimateItemDialogPage.clickCancelButton();
    await userProfilePage.clickSignOut();
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await assembliesPage.clickAssembliesRadioButton();
    await assembliesPage.navigateToNewlyCreatedAssembly();
    await createAssemblyPage.selectMemberRowByIndex(0);
    await createAssemblyPage.clickItemInputFieldGeneralTabEditMemberPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - If there is a persisted WBS choice available for the cost library, then that should be the selected value in the Organized By drop-down as soon as the user opens the Add Item to Assembly dialog', async () => {
    expect(await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });
});
