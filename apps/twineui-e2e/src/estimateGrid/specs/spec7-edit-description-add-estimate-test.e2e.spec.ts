import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Edit description from the right pane", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon selecting an item from the middle pane by double clicking on it should populate the respective item in the Takeoff Items pane", async () => {
    await estimateGridPage.getSelectedMinorCodeFromLeftPane();
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    expect(await estimateGridPage.getTakeoffPaneItemCodeDesc(0)).toBe(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.clItemSelectedThroughDoubleClick);
  });

  it("Test02 - Takeoff Items count should be incremented by one everytime when the user selects an item from the middle pane by double clicking on an item", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(1);
  });

  it("Test03 - User can able to edit the description field", async () => {
    await estimateGridPage.editDescription(0);
    expect(await estimateGridPage.editDescriptionFieldBorderBottomBlue()).toBe(true);
  });
});