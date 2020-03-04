import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Max length validaiton in description", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
  });

  beforeEach(async () => {
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Description field must be no more than 300 characters log", async () => {
    await estimateGridPage.editDescription(0, generateUniqueName(301));
    expect(await estimateGridPage.editDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Add button should be in the disabled state", async () => {
    expect(await estimateGridPage.isAddItemButtonEnabled()).toBe(false);
  });

  it("Test03 - User can able to remove the error description by clicking on the remove icon", async () => {
    await estimateGridPage.removeAllItemsFromTheTakeoffPane();
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    expect(await estimateGridPage.isAddItemButtonEnabled()).toBe(true);
  });
});