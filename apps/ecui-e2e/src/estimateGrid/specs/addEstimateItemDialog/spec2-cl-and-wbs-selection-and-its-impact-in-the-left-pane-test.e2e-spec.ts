import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { CostLibraryCardsPage } from '../../../costLibraryCards/pages/cost-library-cards.page';
import { CLCardsGlobals } from '../../../globals/cost-library-cards-global';
import { CLCreationGlobals } from '../../../globals/cost-library-creation-global';
import { WBSGlobals } from '../../../globals/wbs-global';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { WBSServiceUtil } from '../../../serviceHelper/wbs-service-helper.util';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsServiceUtil = new WBSServiceUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Validate CL and WBS dropdown in the Add Estimate Item dialog', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 3, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await costLibraryCardsPage.getListOfOnlineLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the CL dropdown shows up the list of online cost libraries for selection', async () => {
    await addEstimateItemDialogPage.clickCLDropdown();
    expect(await addEstimateItemDialogPage.getCLDropdownListItems()).toEqual(CLCardsGlobals.onlineLibraries);
  });

  it('Test02 - Make sure that the offline cost libraries are not displayed in the CL dropdown list', async () => {
    expect(await addEstimateItemDialogPage.getCLDropdownListItems()).not.toContain(CLCreationGlobals.costLibraryName);
  });

  it('Test03 - The user can select any of the online cost libraries from the CL dropdown list', async () => {
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(CLCreationGlobals.costCenterTextInputBar);
    await addEstimateItemDialogPage.getSelectedCLNameAddEstItemDialog();
    expect(await AddEstimateItemDialogGlobals.selectedCLDropdownValue).toBe(
      CLCardsGlobals.onlineLibraries[0] + ' (' + CLCreationGlobals.costCenterTextInputBar + ')'
    );
  });

  it('Test04 - As soon as the user selects an online cost library from the CL dropdown the first possible entry from the list of WBSes that are attributed to the selected CL should be the default WBS', async () => {
    await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog();
    expect(await AddEstimateItemDialogGlobals.selectedWBSDropdownValue).toBe(WBSGlobals.wbsName);
  });

  it('Test05 - Based on the WBS selection made the left pane should be populated with the appropriate WBS tree', async () => {
    await wbsServiceUtil.getWorkBreakdownsByWBSTypeIndex(WBSGlobals.wbsName, 1, ' - ');
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      WBSGlobals.workBreakdownsOfSpecificWBSType
    );
  });

  it('Test06 - When the user switches back to the default cost library the first possible entry from the list of WBSes that are attributed to the default CL should be populated in the WBS dropdown', async () => {
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog();
    expect(await AddEstimateItemDialogGlobals.selectedWBSDropdownValue).toBe(jsonCommon.sampleCLAndWBSes.wbses[0]);
  });

  it('Test07 - Appropriate WBS tree should be loaded in the left pane when the user switches back to default cost library from a different one', async () => {
    await wbsServiceUtil.getWorkBreakdownsByWBSTypeIndex(jsonCommon.sampleCLAndWBSes.wbses[0], 1, ' - ');
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      WBSGlobals.workBreakdownsOfSpecificWBSType
    );
  });

  it('Test08 - Clicking on the WBS dropdown shows up the list of online WBSes that are attributed to the selected CL', async () => {
    await addEstimateItemDialogPage.clickWBSDropdown();
    expect(await addEstimateItemDialogPage.getWBSDropdownListItems()).toEqual(jsonCommon.sampleCLAndWBSes.wbses);
  });

  it('Test09 - The user can select any of the online WBSes that are attributed to the selected CL from the WBS dropdown list', async () => {
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[1]);
    await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog();
    expect(await AddEstimateItemDialogGlobals.selectedWBSDropdownValue).toBe(jsonCommon.sampleCLAndWBSes.wbses[1]);
  });

  it('Test10 - Appropriate WBS tree should be loaded in the left pane when the user selects a different WBS from the WBS dropdown', async () => {
    await wbsServiceUtil.getWorkBreakdownsByWBSTypeIndex(jsonCommon.sampleCLAndWBSes.wbses[1], 1, ' - ');
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      WBSGlobals.workBreakdownsOfSpecificWBSType
    );
  });
});
