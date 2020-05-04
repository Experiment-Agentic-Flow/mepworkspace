import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { browser, protractor } from "protractor";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');


describe("cost type tab labor field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to select all the cost categories", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.assignUnAssignAllCostCategories();
    await browser.sleep(2000);
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test02 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected", async () => {
    expect(await itemsPage.getCostsTabFieldLabelTexts()).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test03 - Verify the fields of Labor in cost tab", async () => {
    expect(await itemsPage.getLaborFieldLabelTexts()).toEqual(ItemsPageGlobals.laborFieldLabelTexts);
  });

  it("Test04 - Verify the calculation of unit cost for labor", async () => {
    expect(await itemsPage.calculateUnitCostForLabor(2,5)).toEqual(itemsPage.getLaborUnitCost());
  });

  // it("Test05 - Verify the change in unit cost when the user edits a field", async () => {
  //   await itemsPage.editLaborConversionField(3);
  //   expect(await itemsPage.calculateUnitCostForLabor(2,5)).toEqual(itemsPage.getLaborUnitCost());
  // });
});