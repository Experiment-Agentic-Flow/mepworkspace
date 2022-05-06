import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { ItemExplorerPage } from '../../pages/item-explorer.page';
import { protractor, browser } from 'protractor';
import { EstimateServiceUtil } from '../../../serviceHelper/estimate-service-helper.util';
import { EstimateCreationGlobals } from '../../../globals/estimate-creation-global';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';

const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const itemExplorerPage = new ItemExplorerPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateServiceUtil = new EstimateServiceUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonEstimateGridData = require('../../testData/data.json');

describe('Item Explorer Fundamental Check', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  afterAll(async () => {
    await itemExplorerPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Double clicking on the row header for an item should bring up the Edit Estimate Item dialog', async () => {
    await estimateGridPage.doubleClickOnRowHeaderCell(0);
    expect(await itemExplorerPage.isItemExplorerDialogDisplayed()).toBe(true);
  });

  it('Test02 - Verify the selected cost types populated in the multi select combobox', async () => {
    await estimateServiceUtil.getTakeoffRecordSelectedCostTypesByIndex(EstimateCreationGlobals.estimateName, 0);
    expect(await itemExplorerPage.getSelectedCostTypesFromMultiSelectCombobox()).toEqual(EstimateGridGlobals.takeoffRecordSelectedCostTypes);
  });

  it('Test03 - Make sure that the Edit Estimate Item dialog is populated with the corresponding item information', async () => {
    await estimateServiceUtil.getWBSMinorIdsLinkedToTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 0);
    expect(await itemExplorerPage.isRelevantInfoDisplayedInIE(EstimateGridGlobals.takeoffRecordSecondaryPayload)).toBe(true);
  });
});
