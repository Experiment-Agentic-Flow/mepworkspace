import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { CostLibraryCardsPage } from '../../../costLibraryCards/pages/cost-library-cards.page';
import { CLCreationGlobals } from '../../../globals/cost-library-creation-global';
import { ItemsPage } from '../../../itemsPage/pages/items-page.page';
import { ItemsPageGlobals } from '../../../globals/items-page-global';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const itemsPage = new ItemsPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Validate left and middle pane when no wbs available for selected CL', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
    await itemsPage.clickLibrariesBreadCrumb();
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(CLCreationGlobals.costLibraryName);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - If there are no WBS available for the selected CL, then the WBS dropdown should be populated with No WBS Availabe', async () => {
    expect(await addEstimateItemDialogPage.isNoWBSAvailableWatermarkDisplayedInTheSelectedDropdown()).toBe(true);
  });

  it('Test02 - If there are no WBS available for the selected CL, then the left should go blank', async () => {
    expect(await addEstimateItemDialogPage.isLeftPaneBlank()).toBe(true);
  });

  it('Test03 - Orphan CL items should be displayed in the middle pane when there are no WBS available for the selected CL', async () => {
    expect(await addEstimateItemDialogPage.getCLItemCodesFromMiddlePane()).toEqual([ItemsPageGlobals.itemCode]);
  });

  it('Test04 - The middle pane should go blank if the user selects a different CL from the CL dropdown', async () => {
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });
});
