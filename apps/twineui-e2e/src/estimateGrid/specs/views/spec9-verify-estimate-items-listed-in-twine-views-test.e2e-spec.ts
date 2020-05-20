import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { WBSGlobals } from "../../../globals/wbs-global";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { protractor, browser } from "protractor";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Make sure that each twine view has appropriate items listed under it", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 1, 1);
    await createNewLibraryUtil.createNewCLWithCLItems();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(CLCreationGlobals.costLibraryName);
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectAllItemFromTheMiddlePaneAndClickAddButton();
    await estimateGridPage.getEstimateItemDetails();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Labor view should contain only labor items", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await estimateGridPage.extractLaborItemsFromTakeoffItems();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.extractedLaborItems);
  });
});