import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Max length check takeoff item description", () => {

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

  it("Test01 - Description field has to accept upto 300 characters", async () => {
    await estimateGridPage.editItemDescriptionInTheTakeoffPane(0, generateUniqueName(300)); 
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - Description field must be no more than 300 characters log", async () => {
    await estimateGridPage.editItemDescriptionInTheTakeoffPane(0, generateUniqueName(350));
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test03 - Verify the max length error string", async () => {
    expect(await estimateGridPage.getDescriptionErrorString(0)).toBe(jsonCommon.errorString.maxLength300char);
  });

  it("Test04 - Add button should be in the disabled state", async () => {
    expect(await estimateGridPage.isAddButtonAddEstimateItemDialogEnabled()).toBe(false);
  });

  it("Test05 - User should be able to add an item to the takeoff pane from the middle pane when there is an error in the item description field", async () => {
    await estimateGridPage.getSelectedMinorCodeFromLeftPane();
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(1);
    expect(await estimateGridPage.getTakeoffPaneItemCodeDesc(1)).toBe(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.clItemSelectedThroughDoubleClick);
  });

  it("Test06 - Existing max length error has to be retained even after adding a new CL item to the takeoff pane from the middle pane", async () => {
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test07 - On clearing the 301st character max length error message has to disappear", async () => {
    await estimateGridPage.clickIntoATakeoffItemDescriptionField(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test08 - Ensure that the Add button is enabled once the user rectifies the max length error", async () => {
    expect(await estimateGridPage.isAddButtonAddEstimateItemDialogEnabled()).toBe(true);
  });

});