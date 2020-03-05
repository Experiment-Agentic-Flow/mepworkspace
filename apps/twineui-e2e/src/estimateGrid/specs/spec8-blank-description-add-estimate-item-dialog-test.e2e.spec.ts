import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

describe("Takeoff pane blank description validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await browser.sleep(1000);
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon clearing the description field no error message should be displayed", async () => {
    await estimateGridPage.clearItemDescriptionFieldTakeoffPane(0);
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - The user should be allowed to tab out from the description field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateGridPage.getItemDescriptionFromTakeoffPane(0)).toBe('');
  });

  it("Test03 - User should be allowed to edit the description field when it is blank", async () => {
    await estimateGridPage.editItemDescriptionInTheTakeoffPane(0);
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });
});