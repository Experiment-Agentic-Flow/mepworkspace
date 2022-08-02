import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { async } from 'q';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonEstimateGridData = require('../../testData/data.json');

let leftPaneItemsWhenAMinorIsSelected: string[];
let listOfItemsInMiddlePane: string[];

describe('Add button - Add Estimate Dialog', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getSelectedMinorCodeFromLeftPane();
    leftPaneItemsWhenAMinorIsSelected = await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState();
    listOfItemsInMiddlePane = await addEstimateItemDialogPage.getListOfItemsInTheMiddlePane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Add button should get enabled as soon as the user adds an item to the takeoff pane', async () => {
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    expect(await addEstimateItemDialogPage.isAddButtonEnabled()).toBe(true);
  });

  it('Test02 - Estimate grid has to be populated with the CL Items when the user clicks the add button after adding items to the takeoff pane', async () => {
    await addEstimateItemDialogPage.getListOfTakeoffItemDescriptions();
    await addEstimateItemDialogPage.clickAddButton();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(
      AddEstimateItemDialogGlobals.listOfTakeoffItemDescription
    );
  });

  it('Test03 - The takeoff pane should be blank if the user reopens the add estimate item dialog after adding items to the estimate grid', async () => {
    await estimateGridPage.clickAddItemsButton();
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(0);
  });

  it('Test04- Reopening the Add Estimate Item dialog should resemble the exact WBS pane view the user left before adding items to the estimate grid', async () => {
    expect(await addEstimateItemDialogPage.getCodeAndDescriptionOfWBSTreeInCollapsedState()).toEqual(
      leftPaneItemsWhenAMinorIsSelected
    );
  });

  it('Test05- The items in the middle pane should be retained if the user reopens the add estimate item dialog after adding items to the estimate grid', async () => {
    expect(await addEstimateItemDialogPage.getListOfItemsInTheMiddlePane()).toEqual(listOfItemsInMiddlePane);
  });
});
