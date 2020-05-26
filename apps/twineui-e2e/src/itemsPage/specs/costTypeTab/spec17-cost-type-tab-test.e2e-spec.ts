import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { CostTypeTablePage } from "../../../costTypeTable/pages/cost-type-table.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { async } from "q";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const costTypeTablePage = new CostTypeTablePage();
const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Cost center remove impacts in the cost type tab", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,0);
    await itemsPage.clickGearIcon();
  });

  afterEach(async () => {
    await itemsPage.addCostCenterFromSettingsPanel();
    await itemsPage.getCostCenterText(0);
    await itemsPage.clickCostCenterChip(0);
    await itemsPage.clickGearIcon();
  })

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - After removing a cost center from the settings panel verify that the cost type tab is updated appropriately", async () => {
    await itemsPage.removeCCOrWBS(CLCreationGlobals.costCenterTextInputBar);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    const costCategoryLabelTexts = await itemsPage.getCostCategoryLabelTexts();
    expect(await costCategoryLabelTexts[0]).toEqual(ItemsPageGlobals.costCategoryDropdownListItems[0]);
  });

  it("Test02 - Removing a deselected cost center and its impact on cost type tab", async () => {
    await itemsPage.removeCCOrWBS(ItemsPageGlobals.costCenterName);
    const costCategoryLabelTexts = await itemsPage.getCostCategoryLabelTexts();
    const arrLength = costCategoryLabelTexts.length;
    expect(await costCategoryLabelTexts[arrLength-1]).toEqual(ItemsPageGlobals.costCategoryDropdownListItems[0]);
  });

  // it("Test03 - The cost type tab info has to be retained even if the user deletes the cost category assigned to a CL item", async () => {
  //   await leftNavigationPage.selectCostLibrariesFromLeftNav();
  //   await costTypeTablePage.deleteNewlyAddedCostCategory();
  // });

});