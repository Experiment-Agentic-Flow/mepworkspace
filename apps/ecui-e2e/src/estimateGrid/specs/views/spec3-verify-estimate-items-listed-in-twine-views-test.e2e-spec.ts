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
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";
import { protractor, browser } from "protractor";
import { AddEstimateItemDialogPage } from "../../pages/add-item-to-estimate-dialog.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Make sure that each twine view has appropriate items listed under it", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 1, 1);
    await createNewLibraryUtil.createNewCLWithCLItems();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(CLCreationGlobals.costLibraryName);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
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

  it("Test02 - Materials view should contain only material items", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[2]);
    await estimateGridPage.extractMaterialItemsFromTakeoffItems();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.extractedMaterialItems);
  });

  it("Test03 - Equipment view should contain only equipment items", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[3]);
    await estimateGridPage.extractEquipmentItemsFromTakeoffItems();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.extractedEquipmentItems);
  });

  it("Test04 - Subcontractor view should contain only subcontractor items", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[4]);
    await estimateGridPage.extractSubcontractorItemsFromTakeoffItems();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.extractedSubcontractorItems);
  });

  it("Test05 - Incomplete Takeoff view should contain estimate item for which the takeoff quantity is yet to be defined", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[5]);
    await estimateGridPage.extractIncompleteTakeoffItemsFromTakeoffItems();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.extractedIncompleteTakeoffItems);
  });

  it("Test06 - Unit Prices view should contain all the takeoff items sorted by WBS minor code and item code columns", async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[6]);
    await estimateGridPage.getListOfItemDescriptionFromEstGrid()
    expect(await estimateGridPage.extractItemDescriptionColumnFromEstGridItemDetails()).toEqual(EstimateGridGlobals.listOfItemDescriptionEstGrid);
  });

  // it("Test07 - All details view should contain all the takeoff items sorted by WBS minor code and item code columns", async () => {
  //   await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  //   await estimateGridPage.getListOfItemDescriptionFromEstGrid()
  //   expect(await estimateGridPage.extractItemDescriptionColumnFromEstGridItemDetails()).toEqual(EstimateGridGlobals.listOfItemDescriptionEstGrid);
  // });
  
});