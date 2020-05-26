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
    await itemsPage.assignUnassignACostCategory(0,2);
    await itemsPage.enterConversion(0, subcontractorConversion);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the subcontractor cost components populated in the cost type tab", async () => {
    expect(await itemsPage.getCostInputFieldLabelTexts()).toEqual(jsonItems.costTypeTab.subcontractorCostComponents);
  });

  it("Test02 - Subcontractor productivity has no changes for a given subcontractor when the user enters the subcontractor unit cost", async () => {
    subcontractorUnitCost = await Number(generateUniqueName(1, "numeric"));
    await itemsPage.enterUnitCost(0, subcontractorUnitCost);
    await console.log(subcontractorConversion);
    await console.log(subcontractorUnitCost);
    expect(await itemsPage.getVariousCostComponentsOfACostCategory(0)).toEqual([subcontractorConversion,NaN,subcontractorUnitCost,subcontractorUnitCost]);
  });

});