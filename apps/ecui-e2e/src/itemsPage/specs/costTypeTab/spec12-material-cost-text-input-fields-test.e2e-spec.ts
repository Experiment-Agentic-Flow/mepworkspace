import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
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

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCostTypeTableData = require('../../../costTypeTable/testData/data.json');

let materialConversion: number = Number(generateUniqueName(1, "numeric"));
let materialRate: number = Number(generateUniqueName(1, "numeric"));
let materialUnitCost: number;

describe("cost type tab material field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.selectDesiredCostCategory(jsonCostTypeTableData.expectedText.costTypeListItems[2]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the material cost components populated in the cost type tab", async () => {
    expect(await itemsPage.getCostInputFieldLabelTexts()).toEqual(jsonItems.costTypeTab.materialCostComponents);
  });

  it("Test02 - By default, all the material cost component values should be zero", async () => {
    expect(await itemsPage.isEveryCostComponentValueZero(0)).toBe(true);
  });

  it("Test03 - Material unit cost should be automatically populated upon entering material conversion and material rate", async () => {
    await itemsPage.enterConversion(0, materialConversion);
    await itemsPage.enterRate(0, materialRate);
    materialUnitCost = await Number(materialConversion * materialRate);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([materialConversion,materialRate,materialUnitCost,materialUnitCost]);
  });

  it("Test04 - When a selected cost category is of the type material then the grand unit cost should be the material unit cost", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(materialUnitCost);
  });

  it("Test05 - Material unit cost value has to be calculated automatically when the user edits either material conversion or material rate", async () => {
    materialConversion = await Number(generateUniqueName(1, "numeric"));
    materialUnitCost = await Number(materialConversion * materialRate);
    await itemsPage.enterConversion(0, materialConversion);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([materialConversion,materialRate,materialUnitCost,materialUnitCost]);
  });

  it("Test06 - Make sure that the grand unit cost is updated when the user edits either material conversion or material rate", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(materialUnitCost);
  });

  it("Test07 - Material productivity has to be calculated automatically for a given material rate when the user edits the material unit cost", async () => {
    materialUnitCost = await Number(generateUniqueName(1, "numeric"));
    await itemsPage.enterUnitCost(0, materialUnitCost);
    materialRate = await Number(materialUnitCost / materialConversion);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([materialConversion,materialRate,materialUnitCost,materialUnitCost]);
  });

  it("Test08 - Make sure that the grand unit cost is updated when the user edits either the material unit cost", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(materialUnitCost);
  });

});