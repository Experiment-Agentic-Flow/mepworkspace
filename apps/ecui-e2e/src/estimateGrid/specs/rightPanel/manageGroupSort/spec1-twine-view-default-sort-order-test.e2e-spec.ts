import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { AddEstimateItemDialogPage } from '../../../pages/add-item-to-estimate-dialog.page';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../../common/testData/data.json');
const jsonEstimateGridData = require('../../../testData/data.json');
const jsonSortGroupData = require('../../../testData/group-sort-data.json');

describe('Each twine view should be sorted by wbs minor code and item code by default', async () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.TAB,
        protractor.Key.TAB,
        protractor.Key.ENTER,
        protractor.Key.TAB,
        protractor.Key.TAB,
        protractor.Key.ENTER
      );
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    // await groupSortPage.getSortInfoFromRightPanel();
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - By default, All Details view should be sorted by wbs minor code and item code in the ascending order', async () => {
    await estimateGridPage.getEstimateItemsInfoAllDetailsView();
    expect(
      await groupSortPage.dynamicSortMultiple(
        EstimateGridGlobals.allDetailsItemsInfo,
        jsonSortGroupData.twineViewDefaultSortOrder
      )
    ).toEqual(EstimateGridGlobals.allDetailsItemsInfo);
  });

  it('Test02 - By default, Labor view should be sorted by wbs minor code and item code in the ascending order', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await estimateGridPage.getEstimateItemsInfoLaborView();
    expect(
      await groupSortPage.dynamicSortMultiple(
        EstimateGridGlobals.laborItemsInfo,
        jsonSortGroupData.twineViewDefaultSortOrder
      )
    ).toEqual(EstimateGridGlobals.laborItemsInfo);
  });

  it('Test03 - By default, Materials view should be sorted by wbs minor code and item code in the ascending order', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[2]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoMaterialsView();
    expect(
      await groupSortPage.dynamicSortMultiple(
        EstimateGridGlobals.materialItemsInfo,
        jsonSortGroupData.twineViewDefaultSortOrder
      )
    ).toEqual(EstimateGridGlobals.materialItemsInfo);
  });

  it('Test04 - By default, Equipment view should be sorted by wbs minor code and item code in the ascending order', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[3]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoEquipmentView();
    expect(
      await groupSortPage.dynamicSortMultiple(
        EstimateGridGlobals.equipmentItemsInfo,
        jsonSortGroupData.twineViewDefaultSortOrder
      )
    ).toEqual(EstimateGridGlobals.equipmentItemsInfo);
  });

  it('Test05 - By default, Subcontractor view should be sorted by wbs minor code and item code in the ascending order', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[4]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoSubcontractorView();
    expect(
      await groupSortPage.dynamicSortMultiple(
        EstimateGridGlobals.subcontractorItemsInfo,
        jsonSortGroupData.twineViewDefaultSortOrder
      )
    ).toEqual(EstimateGridGlobals.subcontractorItemsInfo);
  });

  it('Test06 - By default, Incomplete Takeoff view should be sorted by wbs minor code and item code in the ascending order', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[5]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoIncompleteTakeoffView();
    expect(
      await groupSortPage.dynamicSortMultiple(
        EstimateGridGlobals.incompleteTakeoffItemsInfo,
        jsonSortGroupData.twineViewDefaultSortOrder
      )
    ).toEqual(EstimateGridGlobals.incompleteTakeoffItemsInfo);
  });

  it('Test07 - By default, Unit Costs view should be sorted by wbs minor code and item code in the ascending order', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[6]);
    await estimateGridPage.getEstimateItemsInfoUnitPricesView();
    expect(
      await groupSortPage.dynamicSortMultiple(
        EstimateGridGlobals.unitCostsItemsInfo,
        jsonSortGroupData.twineViewDefaultSortOrder
      )
    ).toEqual(EstimateGridGlobals.unitCostsItemsInfo);
  });
});
