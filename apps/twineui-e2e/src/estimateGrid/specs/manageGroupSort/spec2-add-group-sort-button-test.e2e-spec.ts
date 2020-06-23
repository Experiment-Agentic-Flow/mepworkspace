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

describe("Add group sort button validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await estimateGridPage.clickManageGroupSort();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the add group/sort button should shift the focus to the text input area of newly added sort/group dropdown", async () => {
    expect(await estimateGridPage.isSearchTextInputInsertColSortGroupByBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - By default, sort ascending icon should be in the selected state", async () => {
    expect(await estimateGridPage.isSortAscendingIconInSelectedState(2)).toBe(true);
  });

  it("Test03 - By default, group by toggle should be in the enabled state", async () => {
    expect(await estimateGridPage.isGroupByToggleEnabled(2)).toBe(true);
  });

  it("Test04 - By default, newly added sort/group dropdown row should be in the expanded state", async () => {
    expect(await estimateGridPage.isNewlyAddedSortGroupRowExpanded(2)).toBe(true);
  });

});