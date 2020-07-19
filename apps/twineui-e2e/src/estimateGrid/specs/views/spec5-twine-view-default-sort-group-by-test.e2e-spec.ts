import { async } from 'q';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';

const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');
const jsonEstimateGridData = require('../../testData/data.json');

describe('Each twine view should be sorted by wbs minor code and item code by default', async () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(jsonCommon.sampleCLAndWBSes.costLibrary);
    await estimateGridPage.clickExpandCollapseIconWBSPane(2);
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
    await estimateGridPage.selectAllItemFromTheMiddlePaneAndClickAddButton();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.getSortInfoFromRightPanel();
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectAllItemFromTheMiddlePaneAndClickAddButton();
  });

  afterAll(async () => {});

  it('Test01 - By default, All Details view should be sorted by wbs minor code and item code', async () => {
    await estimateGridPage.getEstimateItemsInfoAllDetailsView()
    expect(await estimateGridPage.dynamicSortMultiple(EstimateGridGlobals.allDetailsItemsInfo, EstimateGridGlobals.sortInfo)).toEqual(EstimateGridGlobals.allDetailsItemsInfo);
  });

  it('Test02 - By default, Labor view should be sorted by wbs minor code and item code', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await estimateGridPage.getEstimateItemsInfoLaborView();
    expect(await estimateGridPage.dynamicSortMultiple(EstimateGridGlobals.laborItemsInfo, EstimateGridGlobals.sortInfo)).toEqual(EstimateGridGlobals.laborItemsInfo);
  });

  it('Test03 - By default, Materials view should be sorted by wbs minor code and item code', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[2]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoMaterialsView();
    expect(await estimateGridPage.dynamicSortMultiple(EstimateGridGlobals.materialItemsInfo, EstimateGridGlobals.sortInfo)).toEqual(EstimateGridGlobals.materialItemsInfo);
  });

  it('Test04 - By default, Equipment view should be sorted by wbs minor code and item code', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[3]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoEquipmentView()
    expect(await estimateGridPage.dynamicSortMultiple(EstimateGridGlobals.equipmentItemsInfo, EstimateGridGlobals.sortInfo)).toEqual(EstimateGridGlobals.equipmentItemsInfo);
  });

  it('Test05 - By default, Subcontractor view should be sorted by wbs minor code and item code', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[4]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoSubcontractorView()
    expect(await estimateGridPage.dynamicSortMultiple(EstimateGridGlobals.subcontractorItemsInfo, EstimateGridGlobals.sortInfo)).toEqual(EstimateGridGlobals.subcontractorItemsInfo);
  });

  it('Test06 - By default, Incomplete Takeoff view should be sorted by wbs minor code and item code', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[5]);
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await estimateGridPage.getEstimateItemsInfoIncompleteTakeoffView()
    expect(await estimateGridPage.dynamicSortMultiple(EstimateGridGlobals.incompleteTakeoffItemsInfo, EstimateGridGlobals.sortInfo)).toEqual(EstimateGridGlobals.incompleteTakeoffItemsInfo);
  });

  it('Test07 - By default, Unit Costs view should be sorted by wbs minor code and item code', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[6]);
    await estimateGridPage.getEstimateItemsInfoUnitPricesView()
    expect(await estimateGridPage.dynamicSortMultiple(EstimateGridGlobals.unitCostsItemsInfo, EstimateGridGlobals.sortInfo)).toEqual(EstimateGridGlobals.unitCostsItemsInfo);
  });
});
