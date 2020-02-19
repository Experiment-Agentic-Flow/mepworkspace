import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Add Estimate Item dialog left pane validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    // await createNewLibraryUtil.createNewLibraryWithDesiredWBSAndEnableLibrarySharing();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the expand/collapse icon in the WBS tree should expand the respective node", async () => {
    await estimateGridPage.clickExpandCollapseIconWBSPane(4);
    expect(await estimateGridPage.isWBSNodeExpanded(4)).toBe(true);
  });

  it("Test02 - The middle pane has to be populated with the items once the user selects a minor(for a 3-level WBS) from the left pane that has items already attributed to it", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await estimateGridPage.getCLItemDesFromMiddlePane()).toEqual(jsonEstimateGridData.middlePaneCLItems.G1010SiteClearing);
  });

  it("Test03 - The middle pane should go blank if the user selects a minor(for a 3-level WBS) which has got no items attributed to it", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await estimateGridPage.isMiddlePaneBlank()).toBe(true);
  });

  it("Test04 - The items populated in the middle pane should change dynamically upon selecting a different minor which has got items attributed to it", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await estimateGridPage.getCLItemDesFromMiddlePane()).toEqual(jsonEstimateGridData.middlePaneCLItems.G2050Landscaping);
  });

  it("Test05 - The middle pane should go blank if the user selects a different WBS from the WBS dropdown list", async () => {
    await estimateGridPage.selectAWBSFromWBSDropDownListAddEstItemDialog(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(await estimateGridPage.isMiddlePaneBlank()).toBe(true);
  });

  it("Test06 - Every time when the user selects a different WBS from the WBS dropdown list the WBS tree in the left pane should be in the collapsed state", async () => {
    expect(await estimateGridPage.isWBSTreeInTheLeftPaneCollapsed()).toBe(true);
  });

});