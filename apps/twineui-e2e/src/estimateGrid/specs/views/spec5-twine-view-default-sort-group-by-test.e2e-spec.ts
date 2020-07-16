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
    const arr = await EstimateGridGlobals.estimateGridItemsInfo.slice(0);
    const sortedArr = await arr.sort(estimateGridPage.sortMultiple(EstimateGridGlobals.sortInfo));
    expect(await arr).toEqual(sortedArr);
  });
});
