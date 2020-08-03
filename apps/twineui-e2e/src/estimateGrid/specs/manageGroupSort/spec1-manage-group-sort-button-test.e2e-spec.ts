import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { DeleteAllEstimatesUtil } from "../../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { browser } from "protractor";
import { Driver } from "selenium-webdriver/ie";
import { protractor } from "protractor/built/ptor";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Manage group sort button validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the manage group/sort button should display the right panel", async () => {
    await estimateGridPage.clickManageGroupSort();
    expect(await estimateGridPage.isManageGroupSortPanelDisplayed()).toBe(true);
  });

  it("Test02 - Default tab focus should be on the add group sort button", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await estimateGridPage.isNewSortRowDisplayedInRightPanel(2)).toBe(true);
  });

});