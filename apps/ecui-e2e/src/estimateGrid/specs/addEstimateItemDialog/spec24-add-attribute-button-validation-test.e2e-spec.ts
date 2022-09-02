import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { CreateEstimateWBSUtil } from '../../utils/create-estimate-wbs-helper.util';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { SystemLevelTablePage } from '../../../systemLevelTable/pages/system-level-table.page';
import { EstimateRightPanelPage } from '../../pages/right-panel.page';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateWBSCreationPage } from '../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const systemLevelTablePage = new SystemLevelTablePage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Add Attribute button validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createRequiredNoOfWBSesAndEnableTableSharing(2, 3);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(3);
    await systemLevelTablePage.getListOfOnlineWBSTables();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createMultipleEstimateWBSes();
    await estimateWbsCreationPage.getListOfEstimateWBSes();
    await estimateGridPage.clickAddItemsButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking the Add Attribute button should drop the listbox', async () => {
    await addEstimateItemDialogPage.clickAddAttributesButton();
    expect(await addEstimateItemDialogPage.isAddAttributeListBoxDisplayed()).toBe(true);
  });

  it('Test02 - Add Attribute listbox should contain the list of online system WBSes and Estimate specific WBSes', async () => {
    await addEstimateItemDialogPage.constructAListOfOnlineSystemWBSesAndEstimateWBSes();
    expect(await addEstimateItemDialogPage.getAddAttributeDropdownListItems()).toEqual(
      AddEstimateItemDialogGlobals.onlineSystemWBSesPlusEstimateWBSesList.sort()
    );
  });
});
