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

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();

let equipmentConversion: number = Number(generateUniqueName(1, "numeric"));
let equipmentRate: number = Number(generateUniqueName(1, "numeric"));
let equipmentUnitCost: number;

describe("cost type tab equipment field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,0);
    await itemsPage.enterConversion(0, equipmentConversion);
    await itemsPage.enterRate(0, equipmentRate);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the fields of equipment in cost tab", async () => {
    expect(await itemsPage.getEquipmentFieldLabelTexts()).toEqual(ItemsPageGlobals.equipmentFieldLabelTexts);
  });

  it("Test02 - Verify the calculation of unit cost for equipment", async () => {
    equipmentUnitCost = await Number(equipmentConversion * equipmentRate);
    expect(await itemsPage.getTheLaborEquipmentValueOfProductivityRateUnitCostGrandUnitCost(0)).toEqual([equipmentConversion,equipmentRate,equipmentUnitCost,equipmentUnitCost]);

  });

  it("Test03 - Make sure that the grand unit cost is updated - Case 1", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getEquipmentUnitCost());
  });

  it("Test04 - Verify the change in unit cost when the user edits a field", async () => {
    equipmentConversion = await Number(generateUniqueName(1, "numeric"));
    equipmentUnitCost = await Number(equipmentConversion * equipmentRate);
    await itemsPage.enterConversion(0, equipmentConversion);
    expect(await itemsPage.getTheLaborEquipmentValueOfProductivityRateUnitCostGrandUnitCost(0)).toEqual([equipmentConversion,equipmentRate,equipmentUnitCost,equipmentUnitCost]);
  });

  it("Test05 - Make sure that the grand unit cost is updated - Case 2", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getEquipmentUnitCost());
  });

});







































// import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
// import { ItemsPage } from "../../pages/items-page.page";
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

// describe("cost type tab equipment field validations", () => {

//   beforeAll(async () => {
//     await loginIfUserIsNotAlreadyLoggedIn();
//     await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
//     await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
//     await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
//     await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
//     await itemsPage.addItem(0);
//   });

//   afterAll(async () => {
//     await leftNavigationPage.selectCostLibrariesFromLeftNav();
//   });

//   it("Test01 - Verify whether user is able to select Equipment from the cost category dropdown", async () => {
//     await itemsPage.assignUnassignACostCategory(0,1);
//     await itemsPage.getCostsTabFieldLabelTexts();
//     expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costsTabFieldLabelTexts);
//   });

//   it("Test02 - Verify the fields of equipment in cost tab", async () => {
//     expect(await itemsPage.getEquipmentFieldLabelTexts()).toEqual(ItemsPageGlobals.equipmentFieldLabelTexts);
//   });

//   it("Test03 - Verify the calculation of unit cost for equipment", async () => {
//     expect(await itemsPage.calculateEquipmentUnitCostForGivenProductivityAndRate(3,4)).toEqual(itemsPage.getEquipmentUnitCost());
//   });

//   it("Test04 - Make sure that the grand unit cost is updated - Case 1", async () => {
//     expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getEquipmentUnitCost());
//   });

//   it("Test05 - Verify the change in unit cost when the user edits a field", async () => {
//     expect(await itemsPage.calculateEquipmentUnitCostForGivenProductivityAndRate(2,3)).toEqual(itemsPage.getEquipmentUnitCost());
//   });

//   it("Test06 - Make sure that the grand unit cost is updated - Case 2", async () => {
//     expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getEquipmentUnitCost());
//   });

//   it("Test07 - Calculate productivity for a given unit cost and rate", async () => {
//     expect(await itemsPage.calculateEquipmentProductivityForGivenUnitCostAndRate(10,5)).toEqual(itemsPage.getEquipmentProductivity());
//   });
// });