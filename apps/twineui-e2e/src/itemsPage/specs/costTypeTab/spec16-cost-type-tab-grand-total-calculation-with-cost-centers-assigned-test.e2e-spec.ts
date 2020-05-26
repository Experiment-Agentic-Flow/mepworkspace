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

describe("cost type tab grand total calculation with cost center validations", () => {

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
    await itemsPage.defineAllTheCostComponentsInTheCostTab();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the first cost center chip grand unit cost is updated with all the unit cost total value of first cost center chip", async () => {
    const grandUnitCost1 = await itemsPage.getGrandUnitCost(0);
    expect(await itemsPage.getGrandTotalValueAtCostCenterLevel(CLCreationGlobals.costCenterTextInputBar)).toEqual(Number(grandUnitCost1));
  });

  it("Test02 - Make sure that the second cost center chip grand unit cost is updated with all the unit cost total value of seconde cost center chip", async () => {
    await itemsPage.getCostCenterText(1);
    const grandUnitCost2 = await itemsPage.getGrandUnitCost(1);
    expect(await itemsPage.getGrandTotalValueAtCostCenterLevel(ItemsPageGlobals.costCenterName)).toEqual(Number(grandUnitCost2));
  });

});















// import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
// import { ItemsPage } from "../../pages/items-page.page";
// import { browser, protractor } from "protractor";
// import { ItemsPageGlobals } from "../../../globals/items-page-global";
// import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
// import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
// import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
// import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

// const createNewLibraryUtil = new CreateNewLibraryUtil();
// const itemsPage = new ItemsPage();
// const leftNavigationPage = new LeftNavigationPage();
// const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
// const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

// describe("cost type tab grand total validation without assigning cost centers", () => {

//   beforeAll(async () => {
//     await loginIfUserIsNotAlreadyLoggedIn();
//     await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
//     await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
//     await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
//     await itemsPage.addItem(0);
//   });

//   afterAll(async () => {
//     await leftNavigationPage.selectCostLibrariesFromLeftNav();
//   });

//   it("Test01 - The user should be able to select all the cost categories", async () => {
//     await itemsPage.clickCostCategoryCombobox(0);
//     await itemsPage.assignUnAssignAllCostCategories();
//     await browser.sleep(2000);
//     expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
//   });

//   it("Test02 - Verify the calculation of unit cost for labor", async () => {
//     expect(await itemsPage.calculateLaborUnitCostForGivenProductivityAndRate(2,5)).toEqual(itemsPage.getLaborUnitCost());
//   });

//   it("Test03 - Verify the calculation of unit cost for equipment", async () => {
//     expect(await itemsPage.calculateEquipmentUnitCostForGivenProductivityAndRate(3,4)).toEqual(itemsPage.getEquipmentUnitCost());
//   });

//   it("Test04 - Verify the calculation of unit cost for material", async () => {
//     expect(await itemsPage.calculateMaterialUnitCostForGivenRateConversionAndWaste(3,7,2)).toEqual(itemsPage.getMaterialUnitCost());
//   });

//   it("Test05 - Verify the calculation of unit cost for subcontractor", async () => {
//     expect(await itemsPage.enterSubcontractorConversion(20)).toEqual(itemsPage.getSubcontractorUnitCost());
//   });

//   it("Test06 - Verify the calculation of grand total unit cost", async () => {
//     expect(await itemsPage.addAllCostCategoryUnitCosts()).toEqual(itemsPage.getGrandUnitCost());
//   });
// });