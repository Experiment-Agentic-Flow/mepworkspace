import { async } from 'q';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CLCreationGlobals } from '../../../globals/cost-library-creation-global';
import { UserProfilePage } from '../../../userProfile/pages/user-profile.page';
import { WBSGlobals } from '../../../globals/wbs-global';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { EstimateGridNavigationHelperUtil } from '../../utils/estimate-grid-navigation-helper.util';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const userProfilePage = new UserProfilePage();
const estimateGridNavigationHelperUtil = new EstimateGridNavigationHelperUtil();
const createEstimateUtil = new CreateEstimateUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Add Estimate Item dialog persistance check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 2, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(CLCreationGlobals.costCenterTextInputBar);
    await addEstimateItemDialogPage.clickCancelButton();
    await userProfilePage.clickSignOut();
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The persisted CL choice should be selected by default in the CL dropdown', async () => {
    await estimateGridNavigationHelperUtil.navigateToAnEstimateByIndexAndClickAddItemsButton();
    expect(await addEstimateItemDialogPage.getSelectedCLNameAddEstItemDialog()).toBe(
      CLCreationGlobals.costLibraryName + ' (' + CLCreationGlobals.costCenterTextInputBar + ')'
    );
  });

  it('Test02 - The persisted WBS choice should be selected by default in the Organized By drop down', async () => {
    expect(await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });

  it('Test03 - The persisted CL choice should be selected by default in all the existing estimates of the same user', async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await estimateGridNavigationHelperUtil.navigateToAnEstimateByIndexAndClickAddItemsButton(1);
    expect(await addEstimateItemDialogPage.getSelectedCLNameAddEstItemDialog()).toBe(
      CLCreationGlobals.costLibraryName + ' (' + CLCreationGlobals.costCenterTextInputBar + ')'
    );
  });

  it('Test04 - The persisted WBS choice should be selected by default in all the existing estimates of the same user', async () => {
    await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog();
    expect(await AddEstimateItemDialogGlobals.selectedWBSDropdownValue).toBe(WBSGlobals.wbsName);
  });

  it('Test05 - If the persisted CL choice is deleted, show the next possible entry in the list as the active choice', async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await estimateGridNavigationHelperUtil.navigateToAnEstimateByIndexAndClickAddItemsButton();
    expect(await addEstimateItemDialogPage.getSelectedCLNameAddEstItemDialog()).toBe(
      jsonCommon.sampleCLAndWBSes.costLibrary
    );
  });
});
