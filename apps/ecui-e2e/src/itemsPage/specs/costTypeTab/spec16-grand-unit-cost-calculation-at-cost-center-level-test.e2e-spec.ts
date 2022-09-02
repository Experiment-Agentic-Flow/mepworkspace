import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { generateRandomDecimalValue, generateUniqueName } from "../../../common/utils/name-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { browser } from "protractor";
import { UnitsTableGlobals } from "apps/twineui-e2e/src/globals/units-table-globals";
import { async } from "q";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');

let grandUnitCostA;
let grandUnitCostB;

describe("Validate grand unit cost calculation at cost center level", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addNewCostCenter();
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.selectAllCostCategoriesFromCostCategoryDropdownReverse();
    await itemsPage.defineAllTheCostComponentsAtCostCenterLevelInTheCostTab(2);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Grand unit cost of a cost center A should be the sum of all the unit costs that belongs to cost center A", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await itemsPage.getCumulativeUnitCostAtCostCenterLevel(CLCreationGlobals.costCenterTextInputBar)).toEqual(Number(grandUnitCost));
  });

  it("Test02 - Grand unit cost of a cost center A should be the updated upon editing any of the cost component value that belongs to cost center A", async () => {
    await itemsPage.enterConversion(0, Number(generateUniqueName(1, "numeric")));
    grandUnitCostA = await itemsPage.getGrandUnitCost(0);
    expect(await itemsPage.getCumulativeUnitCostAtCostCenterLevel(CLCreationGlobals.costCenterTextInputBar)).toEqual(Number(grandUnitCostA));
  });

  it("Test03 - Grand unit cost of a cost center B should be the sum of all the unit costs that belongs to cost center B", async () => {
    await itemsPage.getCostCenterText(1);
    grandUnitCostB = await itemsPage.getGrandUnitCost(1);
    expect(await itemsPage.getCumulativeUnitCostAtCostCenterLevel(ItemsPageGlobals.costCenterName)).toEqual(Number(grandUnitCostB));
  });

  it("Test04 - Make sure that the grand unit cost of two different cost centers holds appropriate values upon navigating back to the same cost library", async () => {
    await itemsPage.clickLibrariesBreadCrumb();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.clickExpandCollapseIcon(0);
    expect(await itemsPage.getGrandUnitCostOfDifferentCostCenters()).toEqual([grandUnitCostA, grandUnitCostB]);
  });

});