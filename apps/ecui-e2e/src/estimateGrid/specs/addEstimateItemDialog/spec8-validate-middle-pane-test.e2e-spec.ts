import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { ItemsPageGlobals } from '../../../globals/items-page-global';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Middle pane validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 2, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(4);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The middle pane has to be populated with the items once the user selects a minor(for a 3-level WBS) from the left pane that has items already attributed to it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getCLItemsAttributedToASelectedMinor();
    expect(await addEstimateItemDialogPage.getCLItemDesFromMiddlePane()).toEqual(
      ItemsPageGlobals.itemsAttributedToAWBSMinor
    );
  });

  it('Test02 - The middle pane should go blank if the user selects a minor(for a 3-level WBS) which has got no items attributed to it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });

  it('Test03 - The items populated in the middle pane should change dynamically upon selecting a different minor which has got items attributed to it', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getCLItemsAttributedToASelectedMinor();
    expect(await addEstimateItemDialogPage.getCLItemDesFromMiddlePane()).toEqual(
      ItemsPageGlobals.itemsAttributedToAWBSMinor
    );
  });

  it('Test04 - The middle pane should go blank if the user selects a different WBS from the WBS dropdown list', async () => {
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });

  it('Test05 - Every time when the user selects a different WBS from the WBS dropdown list the WBS tree in the left pane should be in the collapsed state', async () => {
    expect(await addEstimateItemDialogPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });
});
