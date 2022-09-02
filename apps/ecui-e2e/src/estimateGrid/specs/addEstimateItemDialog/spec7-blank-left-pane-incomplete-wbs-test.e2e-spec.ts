import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { CostLibraryCardsPage } from '../../../costLibraryCards/pages/cost-library-cards.page';
import { CLCreationGlobals } from '../../../globals/cost-library-creation-global';
import { NavigateToCLUtil } from '../../../costLibraryCards/utils/navigation-helper.util';
import { ItemsPage } from '../../../itemsPage/pages/items-page.page';
import { WBSGlobals } from '../../../globals/wbs-global';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { ItemsPageGlobals } from '../../../globals/items-page-global';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const itemsPage = new ItemsPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

describe('Blank left pane validations when none of the WBS hierarchies in a WBS table is completely defined', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 2, 0);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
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

  it('Test01 - If none of the WBS hierarchies in the selected WBS is completely defined, then the left pane should go blank', async () => {
    expect(await addEstimateItemDialogPage.isLeftPaneBlank()).toBe(true);
  });

  it('Test02 - If none of the WBS hierarchies in the selected WBS is completely defined, then the orphan CL items should be displayed in the middle pane', async () => {
    expect(await addEstimateItemDialogPage.getCLItemCodesFromMiddlePane()).toEqual([ItemsPageGlobals.itemCode]);
  });

  it('Test03 - Even when none of the WBS hierarchies in a WBS is completely defined, that WBS should be shown in the WBS drop down list', async () => {
    expect(await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });
});
