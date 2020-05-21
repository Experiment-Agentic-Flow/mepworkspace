import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { generateRandomDecimalValue, generateUniqueName } from "../../../common/utils/name-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const laborConversion: any = Number(generateUniqueName(1, "numeric"));
const laborRate: any = Number(generateUniqueName(1, "numeric"));
const laborUnitCost = laborConversion * laborRate;


describe("cost type tab labor field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,0);
    await itemsPage.enterConversion(0, laborConversion);
    await itemsPage.enterRate(0, laborRate);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  // it("Test01 - Verify whether user is able to select Labor from the cost category dropdown", async () => {
  //   await itemsPage.assignUnassignACostCategory(0,0);
  //   await itemsPage.getCostsTabFieldLabelTexts();
  //   expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costsTabFieldLabelTexts);
  // });

  it("Test02 - Verify the fields of Labor in cost tab", async () => {
    expect(await itemsPage.getLaborFieldLabelTexts()).toEqual(ItemsPageGlobals.laborFieldLabelTexts);
  });

  it("Test03 - Verify the calculation of unit cost for labor", async () => {
    expect(await itemsPage.getTheLaborValueOfProductivityRateUnitCostGrandUnitCost(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);

  });

  it("Test04 - Make sure that the grand unit cost is updated - Case 1", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getLaborUnitCost());
  });

  it("Test05 - Verify the change in unit cost when the user edits a field", async () => {
    await itemsPage.enterConversion(0, laborConversion);
    await itemsPage.enterRate(0, laborRate);
    expect(await itemsPage.getTheLaborValueOfProductivityRateUnitCostGrandUnitCost(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);
  });

  it("Test06 - Make sure that the grand unit cost is updated - Case 2", async () => {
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