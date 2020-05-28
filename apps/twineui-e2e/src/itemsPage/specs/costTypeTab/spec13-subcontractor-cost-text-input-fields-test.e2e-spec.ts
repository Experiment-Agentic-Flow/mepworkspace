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

let subcontractorConversion: number = Number(generateUniqueName(1, "numeric"));
let subcontractorUnitCost: number;

describe("cost type tab subcontractor field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.selectDesiredCostCategory(jsonCostTypeTableData.expectedText.costTypeListItems[3]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the subcontractor cost components populated in the cost type tab", async () => {
    expect(await itemsPage.getCostInputFieldLabelTexts()).toEqual(jsonItems.costTypeTab.subcontractorCostComponents);
  });

  it("Test02 - By default, all the subcontractor cost component values should be zero", async () => {
    expect(await itemsPage.isEveryCostComponentValueZero(0)).toBe(true);
  });

  it("Test03 - The user should be able to edit the subcontractor productivity", async () => {
    await itemsPage.enterConversion(0, subcontractorConversion);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([subcontractorConversion,0,0]);
  });

  it("Test04 - When a selected cost category is of the type subcontractor then the grand unit cost should be the subcontractor unit cost", async () => {
    subcontractorUnitCost = await Number(generateUniqueName(1, "numeric"));
    await itemsPage.enterUnitCost(0, subcontractorUnitCost);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([subcontractorConversion,subcontractorUnitCost,subcontractorUnitCost]);
  });

});