import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser } from "protractor";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Validate manage group sort button", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the manage group/sort button should display the right panel", async () => {
    await estimateGridPage.clickManageGroupSort();
    expect(await estimateGridPage.isManageGroupSortPanelDisplayed()).toBe(true);
  });

  it("Test02 - Default tab focus should be on the add group sort button", async () => {
    await estimateGridPage.clickAddGroupSort();
    expect(await estimateGridPage.isNewSortRowDisplayedInRightPanel()).toBe(true);
  });
            
});