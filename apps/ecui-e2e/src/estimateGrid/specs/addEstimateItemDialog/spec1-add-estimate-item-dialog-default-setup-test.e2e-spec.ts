import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { WBSServiceUtil } from '../../../serviceHelper/wbs-service-helper.util';
import { WBSGlobals } from '../../../globals/wbs-global';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsServiceUtil = new WBSServiceUtil();

describe('Verify the default setup of Add Estimate Item dialog', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - In the left pane, appropriate WBS tree should be populated', async () => {
    await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog();
    await wbsServiceUtil.getWorkBreakdownsByWBSTypeIndex(AddEstimateItemDialogGlobals.selectedWBSDropdownValue, 1, ' - ');
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      WBSGlobals.workBreakdownsOfSpecificWBSType
    );
  });

  it('Test02 - In the left pane, WBS tree should be in the collapsed state by default', async () => {
    expect(await addEstimateItemDialogPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });

  it('Test03 - The middle pane should be blank by default', async () => {
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });

  it('Test04 - Takeoff Items pane should be empty by default', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(0);
  });

  it('Test05 - By default, add button should be in the disabled state', async () => {
    expect(await addEstimateItemDialogPage.isAddButtonEnabled()).toBe(false);
  });

  it('Test06 - By default, cancel button should be in the enabled state', async () => {
    expect(await addEstimateItemDialogPage.isCancelButtonEnabled()).toBe(true);
  });
});
