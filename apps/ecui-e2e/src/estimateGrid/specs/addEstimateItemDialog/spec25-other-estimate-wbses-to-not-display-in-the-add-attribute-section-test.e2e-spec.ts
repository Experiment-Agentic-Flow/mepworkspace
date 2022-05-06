import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateRightPanelPage } from '../../pages/right-panel.page';
import { CreateEstimateWBSUtil } from '../../utils/create-estimate-wbs-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { EstimateWBSGlobals } from '../../../globals/estimate-wbs-globals';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';

const createEstimateUtil = new CreateEstimateUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const leftNavigationPage = new LeftNavigationPage();
const estimateRightPanelPage = new EstimateRightPanelPage();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe('Other Estimate WBS to not display in Add Attributes section of current estimate', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.clickAddAttributesButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Estimate WBSes created for other estimates should not be displayed in the Add Attribute listbox', async () => {
    expect(await addEstimateItemDialogPage.getAddAttributeDropdownListItems()).not.toContain(
      EstimateWBSGlobals.estimateWBSName
    );
  });
});
