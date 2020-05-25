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
    await itemsPage.assignUnassignACostCategory(0,1);
    await itemsPage.enterConversion(0, materialConversion);
    await itemsPage.enterRate(0, materialRate);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the fields of Material in cost tab", async () => {
    expect(await itemsPage.getMaterialFieldLabelTexts()).toEqual(jsonItems.costTypeTab.materialField);
  });

  it("Test02 - Verify the calculation of unit cost for Material", async () => {
    materialUnitCost = await Number(materialConversion * materialRate);
    expect(await itemsPage.getTheMaterialValueOfPriceConversionWasteUnitCost(0)).toEqual([materialRate,materialConversion,materialUnitCost,materialUnitCost]);

  });

  it("Test03 - Make sure that the grand unit cost is updated - Case 1", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getMaterialUnitCost());
  });

  it("Test04 - Verify the change in unit cost when the user edits a field", async () => {
    materialConversion = await Number(generateUniqueName(1, "numeric"));
    materialUnitCost = await Number(materialConversion * materialRate);
    await itemsPage.enterConversion(0, materialConversion);
    expect(await itemsPage.getTheMaterialValueOfPriceConversionWasteUnitCost(0)).toEqual([materialRate,materialConversion,materialUnitCost,materialUnitCost]);
  });

  it("Test05 - Make sure that the grand unit cost is updated - Case 2", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getMaterialUnitCost());
  });

});