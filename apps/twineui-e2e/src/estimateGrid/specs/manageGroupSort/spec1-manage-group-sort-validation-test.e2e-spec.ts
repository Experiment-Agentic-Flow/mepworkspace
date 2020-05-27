import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser } from "protractor";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Validate manage group sort", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await browser.sleep(7000);
    await estimateGridPage.addSampleCostLibraryItemsToEstimateGrid(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the manage group sort icon is displayed", async () => {
    expect(await estimateGridPage.isManageGroupSortIconDisplayed()).toBe(true);
  });

  it("Test02 - Verify the manage group sort text is displayed", async () => {
    expect(await estimateGridPage.getManageGroupSortText()).toBe(jsonEstimateGridData.groupSort.manageGroupSortText);
  });

  it("Test03 - Verify that clicking on manage group sort icon panel is displayed", async () => {
    await estimateGridPage.clickManageGroupSort();
    expect(await estimateGridPage.isGroupSortPanelDisplayed()).toBe(true);
    expect(await estimateGridPage.getManageGroupSortPanelHeaderText()).toBe(jsonEstimateGridData.groupSort.manageGroupSortPanelText);
  });

  it("Test04 - Verify the add group sort text is displayed in the panel", async () => {
    expect(await estimateGridPage.getAddGroupSortText()).toBe(jsonEstimateGridData.groupSort.addGroupSortText);
  });

  it("Test05 - Verify the add group sort icon is displayed", async () => {
    expect(await estimateGridPage.isAddGroupSortIconDisplayed()).toBe(true);
  });

  it("Test06 - Verify that clicking on add group sort icon drop down is displayed", async () => {
    await estimateGridPage.clickAddGroupSort();
    expect(await estimateGridPage.isSortDropDownDisplayed()).toBe(true);
  });

  it("Test06 - Verify that clicking X icon panel is closed", async () => {
    await estimateGridPage.clickXIconInPanel();
    expect(await estimateGridPage.isAddGroupSortIconDisplayed()).toBe(false);
  });
  
            
});