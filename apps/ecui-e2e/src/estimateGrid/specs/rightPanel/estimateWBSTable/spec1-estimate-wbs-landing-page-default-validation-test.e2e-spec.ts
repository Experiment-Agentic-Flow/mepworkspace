import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util"; 
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { EstimateWBSLandingPage } from "../../../pages/estimate-wbs-landing.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CreateEstimateWBSUtil } from "../../../utils/create-estimate-wbs-helper.util";
import { async } from "q";
import { EstimateCreationGlobals } from "../../../../globals/estimate-creation-global";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();


describe("Estimate WBS landing page fundamental checks", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS(2);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - By default, Add level button should be in the disabled state", async () => {
    expect(await estimateWBSLandingPage.isAddLevelButtonEnabled()).toBe(false);
  });

  it("Test02 - Ensure that the initial code field has the cursor focus", async () => {
    expect(await estimateWBSLandingPage.isEstimateWBSCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Name of the estimate should be displayed in the breadcrumb", async () => {
    expect(await estimateWBSLandingPage.getEstimateNameFromTheBreadcrumb()).toBe(EstimateCreationGlobals.estimateName.toUpperCase());
  });

  it("Test04 - Name of the estimate WBS from the right panel should be displayed in the breadcrumb", async () => {
    expect(await estimateWBSLandingPage.getEstimateWBSTableNameFromTheBreadcrumb()).toBe(EstimateWBSGlobals.estimateWBSName.toUpperCase());
  });

  it("Test05 - Hierarchy levels applied shown under the breadcrumb should match the actual value", async () => {
    expect(await estimateWBSLandingPage.getEstimateWBSHierarchyLevelsApplied()).toEqual(EstimateWBSGlobals.estimateWBSHierarchyLevels);
  });

  it("Test06 - Expand/Collapse icon for the default level row should not be displayed until the user adds at least one child to it", async () => {
    expect(await estimateWBSLandingPage.isExpandCollapseIconDisplayed(0)).toBe(false);
  });

  it("Test07 - Add level 2 button should not be enabled until the user defines either code or description field", async () => {
    expect(await estimateWBSLandingPage.isAddChildLevelButtonEnabled(0)).toBe(false);
  });

  it("Test08 - Add level 2 button should be enabled only after defining either code or description field ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(5000);
    expect(await estimateWBSLandingPage.isAddChildLevelButtonEnabled(0)).toBe(true);
  });

  it("Test09 - Expand/Collapse icon for a parent level has to be displayed only when it has at least one child under it ", async () => {
    await estimateWBSLandingPage.clickAddChildLevelButton(0);
    expect(await estimateWBSLandingPage.isExpandCollapseIconDisplayed(0)).toBe(true);
  });

  it("Test10 - Each node should have an option to add a child under it except the leaf node", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30) , protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(5000);
    expect(await estimateWBSLandingPage.isAddChildLevelButtonDisplayed(1)).toBe(false);
  });

  it("Test11 - Leaf node should not have expand/collapse icon ", async () => {
    expect(await estimateWBSLandingPage.isExpandCollapseIconDisplayed(1)).toBe(false);
  });

});