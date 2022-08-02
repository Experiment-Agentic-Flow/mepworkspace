import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');

let leftPaneItemsWhenAMinorIsSelected: string[];
let takeoffItemCodeAndDesc: string;
let listOfItemsInMiddlePane: string[];

describe('Cancel button validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    leftPaneItemsWhenAMinorIsSelected = await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState();
    listOfItemsInMiddlePane = await addEstimateItemDialogPage.getListOfItemsInTheMiddlePane();
    takeoffItemCodeAndDesc = await addEstimateItemDialogPage.getTakeoffItemCodeDesc(0);
    await addEstimateItemDialogPage.clickCancelButton();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the cancel button should not add items in the takeoff pane to the estimate grid', async () => {
    expect((await estimateGridPage.getListOfItemDescriptionFromEstGrid()).length).toEqual(0);
  });

  it('Test02- Reopening the Add Estimate Item dialog should resemble the exact WBS pane view the user left before cancelling out of the add estimate dialog', async () => {
    await estimateGridPage.clickAddItemsButton();
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      leftPaneItemsWhenAMinorIsSelected
    );
  });

  it('Test03- The items which are already there in the middle pane should be retained if the user reopens the add estimate item dialog after cancelling out of the estimate grid', async () => {
    expect(await addEstimateItemDialogPage.getListOfItemsInTheMiddlePane()).toEqual(listOfItemsInMiddlePane);
  });

  it('Test04 - The items which are already there in the takeoff pane should be retained if the user reopens the add estimate item dialog after cancelling out of the estimate grid', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemCodeDesc(0)).toBe(takeoffItemCodeAndDesc);
  });
});
