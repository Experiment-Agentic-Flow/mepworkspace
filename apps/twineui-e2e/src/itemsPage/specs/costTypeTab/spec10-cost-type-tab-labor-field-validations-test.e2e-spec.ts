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
    await itemsPage.assignUnassignACostCategory(0,0);
    await itemsPage.enterConversion(0, laborConversion);
    await itemsPage.enterRate(0, laborRate);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the fields of Labor in cost tab", async () => {
    expect(await itemsPage.getLaborFieldLabelTexts()).toEqual(jsonItems.costTypeTab.laborField);
  });

  it("Test02 - Verify the calculation of unit cost for labor", async () => {
    laborUnitCost = await Number(laborConversion * laborRate);
    expect(await itemsPage.getTheLaborEquipmentValueOfProductivityRateUnitCostGrandUnitCost(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);

  });

  it("Test03 - Make sure that the grand unit cost is updated - Case 1", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getLaborUnitCost());
  });

  it("Test04 - Verify the change in unit cost when the user edits a field", async () => {
    laborConversion = await Number(generateUniqueName(1, "numeric"));
    laborUnitCost = await Number(laborConversion * laborRate);
    await itemsPage.enterConversion(0, laborConversion);
    expect(await itemsPage.getTheLaborEquipmentValueOfProductivityRateUnitCostGrandUnitCost(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);
  });

  it("Test05 - Make sure that the grand unit cost is updated - Case 2", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getLaborUnitCost());
  });

  // it("Test07 - Calculate productivity for a given unit cost and rate", async () => {
  //   expect(await itemsPage.calculateLaborProductivityForGivenUnitCostAndRate(10,5)).toEqual(itemsPage.getLaborProductivity());
  // });

  // it("Test08 - After adding cost center the cost type tab info should be nullified", async () => {
  //   await itemsPage.addCostCenterFromSettingsPanel();
  //   expect(await itemsPage.getLaborUnitCost()).toBe(null);
  // });

});