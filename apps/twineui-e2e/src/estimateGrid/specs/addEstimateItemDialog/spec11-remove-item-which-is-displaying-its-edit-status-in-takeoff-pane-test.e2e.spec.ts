
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Remove item which is displaying its edit status in takeoff pane ", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await browser.sleep(1500);
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await estimateGridPage.editItemDescriptionInTheTakeoffPane(0, generateUniqueName(301));
  });

  beforeEach(async () => {
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to remove a CL item from the takeoff pane by clicking on the remove icon", async () => {
    await estimateGridPage.removeAllItemsFromTheTakeoffPane();
    expect(await estimateGridPage.getListOfTakeOffItems()).toEqual([]);
  });
});