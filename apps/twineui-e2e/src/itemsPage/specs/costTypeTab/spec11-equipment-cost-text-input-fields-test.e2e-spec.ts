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

const jsonCostTypeTableData = require('../../../costTypeTable/testData/data.json');
const jsonItems = require('../../../itemsPage/testData/data.json');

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
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.selectDesiredCostCategory(jsonCostTypeTableData.expectedText.costTypeListItems[1]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the equipment cost components populated in the cost type tab", async () => {
    expect(await itemsPage.getCostInputFieldLabelTexts()).toEqual(jsonItems.costTypeTab.equipmentCostComponents);
  });

  it("Test02 - By default, all the equipment cost component values should be zero", async () => {
    expect(await itemsPage.isEveryCostComponentValueZero(0)).toBe(true);
  });

  it("Test03 - Equipment unit cost should be automatically populated upon entering equipment conversion and equipment rate", async () => {
    await itemsPage.enterConversion(0, equipmentConversion);
    await itemsPage.enterRate(0, equipmentRate);
    equipmentUnitCost = await Number(equipmentConversion * equipmentRate);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([equipmentConversion,equipmentRate,equipmentUnitCost,equipmentUnitCost]);
  });

  it("Test04 - When a selected cost category is of the type equipment then the grand unit cost should be the equipment unit cost", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(equipmentUnitCost);
  });

  it("Test05 - Equipment unit cost value has to be calculated automatically when the user edits either equipment conversion or equipment rate", async () => {
    equipmentConversion = await Number(generateUniqueName(1, "numeric"));
    equipmentUnitCost = await Number(equipmentConversion * equipmentRate);
    await itemsPage.enterConversion(0, equipmentConversion);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([equipmentConversion,equipmentRate,equipmentUnitCost,equipmentUnitCost]);
  });

  it("Test06 - Make sure that the grand unit cost is updated when the user edits either equipment conversion or equipment rate", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(equipmentUnitCost);
  });

  it("Test07 - Equipment productivity has to be calculated automatically for a given equipment rate when the user edits the equipment unit cost", async () => {
    equipmentUnitCost = await Number(generateUniqueName(1, "numeric"));
    await itemsPage.enterUnitCost(0, equipmentUnitCost);
    equipmentConversion = await Number(equipmentUnitCost / equipmentRate);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([equipmentConversion,equipmentRate,equipmentUnitCost,equipmentUnitCost]);
  });

  it("Test08 - Make sure that the grand unit cost is updated when the user edits either the equipment unit cost", async () => {
    const grandUnitCost = await itemsPage.getGrandUnitCost(0);
    expect(await Number(grandUnitCost)).toEqual(equipmentUnitCost);
  });

});