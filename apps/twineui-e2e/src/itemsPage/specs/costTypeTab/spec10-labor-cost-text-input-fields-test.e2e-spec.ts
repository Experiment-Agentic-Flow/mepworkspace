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
import { async } from "q";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCostTypeTableData = require('../../../costTypeTable/testData/data.json');

let laborConversion: number = Number(generateUniqueName(1, "numeric"));
let laborRate: number = Number(generateUniqueName(1, "numeric"));
let laborUnitCost: number;

describe("cost type tab labor field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.selectDesiredCostCategory(jsonCostTypeTableData.expectedText.costTypeListItems[0]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the labor cost components populated in the cost type tab", async () => {
    expect(await itemsPage.getCostInputFieldLabelTexts()).toEqual(jsonItems.costTypeTab.laborCostComponents);
  });

  it("Test02 - By default, all the labor cost component values should be zero", async () => {
    expect(await itemsPage.isEveryCostComponentValueZero(0)).toBe(true);
  });

  it("Test03 - Labor unit cost should be automatically populated upon entering labor conversion and labor rate", async () => {
    await itemsPage.enterConversion(0, laborConversion);
    await itemsPage.enterRate(0, laborRate);
    laborUnitCost = await Number(laborConversion * laborRate);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);
  });

  it("Test04 - When a selected cost category is of the type labor then the grand unit cost should be the labor unit cost", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    await console.log(grandUnitCost);
    expect(await Number(grandUnitCost)).toEqual(laborUnitCost);
  });

  it("Test05 - Labor unit cost value has to be calculated automatically when the user edits either labor conversion or labor rate", async () => {
    laborConversion = await Number(generateUniqueName(1, "numeric"));
    laborUnitCost = await Number(laborConversion * laborRate);
    await itemsPage.enterConversion(0, laborConversion);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);
  });

  it("Test06 - Make sure that the grand unit cost is updated when the user edits either labor conversion or labor rate", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(laborUnitCost);
  });

  it("Test07 - Labor productivity has to be calculated automatically for a given labor rate when the user edits the labor unit cost", async () => {
    laborUnitCost = await Number(generateUniqueName(1, "numeric"));
    await itemsPage.enterUnitCost(0, laborUnitCost);
    laborConversion = await Number(laborUnitCost / laborRate);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);
  });

  it("Test08 - Make sure that the grand unit cost is updated when the user edits either the labor unit cost", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(laborUnitCost);
  });

});