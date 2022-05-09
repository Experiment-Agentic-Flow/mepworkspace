import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('WBS node expand collapse validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking the expand/collapse icon in the WBS tree should expand the respective node', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(2)).toBe(true);
  });

  it('Test02 - The user can have any number of WBS hierarchies in the expanded state in the left pane', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(4);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(4)).toBe(true);
  });

  it('Test03 - Make sure that the initially expanded node remains to be in the expanded state', async () => {
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(2)).toBe(true);
  });

  it('Test04 - The user should be able to collapse the WBS node by clicking the corresponding expand/collapse icon', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(2)).toBe(false);
  });

  it('Test05 - Each WBS node should expand in the order in which it was collapsed', async () => {
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    expect(await addEstimateItemDialogPage.isWBSNodeExpanded(4)).toBe(true);
  });
});
