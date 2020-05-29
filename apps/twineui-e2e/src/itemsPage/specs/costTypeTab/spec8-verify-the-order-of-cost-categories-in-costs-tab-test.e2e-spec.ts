import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { async } from "q";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const jsonCommon = require('../../../common/testData/data.json');
const navigateToCLUtil = new NavigateToCLUtil();
const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Verify the order of cost category in cost type tab", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.selectAllCostCategoriesFromCostCategoryDropdownReverse();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure cost type tab row labels are displayed in the same order in which the cost categories are listed in cost category dropdown list irrespective of the order in which the cost categories were selected", async () => {
    await browser.sleep(4000);
    expect(await itemsPage.getCostCategoryLabelTexts()).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });
});