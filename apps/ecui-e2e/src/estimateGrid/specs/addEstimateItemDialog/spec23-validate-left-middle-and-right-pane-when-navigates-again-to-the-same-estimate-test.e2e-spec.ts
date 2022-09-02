import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { EstimateGridNavigationHelperUtil } from '../../utils/estimate-grid-navigation-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateGridNavigationHelperUtil = new EstimateGridNavigationHelperUtil();

const jsonCommon = require('../../../common/testData/data.json');
let arr: string[];

describe('Validate left, middle and right pane upon navigating again to the same estimate', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    arr = await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.clickCancelButton();
    await estimateGridNavigationHelperUtil.navigateToAnEstimateByIndexAndClickAddItemsButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01- The left pane should be initialized when the user navigates again to the same estimate after leaving away from an estimate', async () => {
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(arr);
  });

  it('Test02 - The middle pane should be blank when the user navigates again to the same estimate after leaving away from an estimate', async () => {
    expect(await addEstimateItemDialogPage.isMiddlePaneBlank()).toBe(true);
  });

  it('Test03 - The takeoff pane should be blank when the user navigates again to the same estimate after leaving away from an estimate', async () => {
    expect(await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane()).toEqual([]);
  });
});
