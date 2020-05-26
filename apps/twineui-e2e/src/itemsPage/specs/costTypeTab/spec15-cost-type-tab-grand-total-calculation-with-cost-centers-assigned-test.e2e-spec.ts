import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { generateRandomDecimalValue, generateUniqueName } from "../../../common/utils/name-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { browser } from "protractor";
import { UnitsTableGlobals } from "apps/twineui-e2e/src/globals/units-table-globals";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const jsonItems = require('../../../itemsPage/testData/data.json');

let conversion: number = Number(generateUniqueName(1, "numeric"));
let rate: number = Number(generateUniqueName(1, "numeric"));
let unitcost: number = Number(generateUniqueName(1, "numeric"));

describe("cost type tab labor field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.assignUnAssignAllCostCategories();
    await itemsPage.enterConversion(0, conversion);
    await itemsPage.enterRate(0, rate);
    await itemsPage.enterConversion(1, conversion);
    await itemsPage.enterRate(1, rate);
    await itemsPage.enterConversion(2, conversion);
    await itemsPage.enterUnitCost(2, unitcost);
    await itemsPage.enterConversion(3, conversion);
    await itemsPage.enterRate(2, rate);
    await itemsPage.enterUnitCost(4, unitcost);
    await browser.sleep(2000);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the grand unit cost is updated with all the unit cost total value", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await itemsPage.getGrandTotalValue()).toEqual(grandUnitCost);
    // expect(await itemsPage.getCostInputFieldLabelTexts()).toEqual(grandUnitCost);
  });

  // it("Test02 - Labor unit cost should be automatically populated upon entering labor conversion and labor rate", async () => {
  //   await itemsPage.enterConversion(0, conversion);
  //   await itemsPage.enterRate(0, rate);
  //   unitcost = await Number(conversion * rate);
  //   expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([conversion,rate,unitcost,unitcost]);
  // });

  // it("Test03 - When a selected cost category is of the type labor then the grand unit cost should be the labor unit cost", async () => {
  //   const grandUnitCost = await itemsPage.getGrandUnitCost(0);
  //   await console.log(grandUnitCost);
  //   expect(await Number(grandUnitCost)).toEqual(unitcost);
  // });

  // it("Test04 - Labor unit cost value has to be calculated automatically when the user edits either labor conversion or labor rate", async () => {
  //   conversion = await Number(generateUniqueName(1, "numeric"));
  //   unitcost = await Number(conversion * rate);
  //   await itemsPage.enterConversion(0, conversion);
  //   expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([conversion,rate,unitcost,unitcost]);
  // });

  // it("Test05 - Make sure that the grand unit cost is updated when the user edits either labor conversion or labor rate", async () => {
  //   const grandUnitCost = await itemsPage.getGrandUnitCost(0);
  //   expect(await Number(grandUnitCost)).toEqual(unitcost);
  // });

  // it("Test07 - Labor productivity has to be calculated automatically for a given labor rate when the user edits the labor unit cost", async () => {
  //   unitcost = await Number(generateUniqueName(1, "numeric"));
  //   await itemsPage.enterUnitCost(0, unitcost);
  //   conversion = await Number(unitcost / rate);
  //   expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([conversion,rate,unitcost,unitcost]);
  // });

  // it("Test08 - Make sure that the grand unit cost is updated when the user edits either the labor unit cost", async () => {
  //   const grandUnitCost = await itemsPage.getGrandUnitCost(0);
  //   expect(await Number(grandUnitCost)).toEqual(unitcost);
  // });

});























// import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
// import { ItemsPage } from "../../pages/items-page.page";
// import { browser, protractor } from "protractor";
// import { ItemsPageGlobals } from "../../../globals/items-page-global";
// import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
// import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
// import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
// import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
// import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";

// const createNewLibraryUtil = new CreateNewLibraryUtil();
// const itemsPage = new ItemsPage();
// const leftNavigationPage = new LeftNavigationPage();
// const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
// const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
// const navigateToCLUtil = new NavigateToCLUtil();

// describe("cost type tab grand total validation without assigning cost centers", () => {

//   beforeAll(async () => {
//     await loginIfUserIsNotAlreadyLoggedIn();
//     await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
//     await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
//     await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
//     await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
//     await itemsPage.addItem(0);
//     await itemsPage.assignUnAssignAllCostCategories();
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
//     expect(await itemsPage.calculateunitcostForGivenProductivityAndRate(2,5)).toEqual(itemsPage.getunitcost());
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