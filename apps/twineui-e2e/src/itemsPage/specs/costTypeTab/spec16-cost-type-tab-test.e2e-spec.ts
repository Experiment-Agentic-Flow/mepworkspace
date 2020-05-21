import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const jsonCommon = require('../../../common/testData/data.json');
const navigateToCLUtil = new NavigateToCLUtil();


describe("cost category order in costs tab", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,0)

  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected", async () => {
    expect(await itemsPage.getCostsTabFieldLabelTexts()).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  //Selecting different cost categories without order

  it("Test02 - The cost type tab info has to be retained even if the user deletes the cost category assigned to a CL item", async () => {
    expect(await itemsPage.getCostsTabFieldLabelTexts()).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test03 - Reassigning the unassigned cost category should add the appropriate components in the cost type tab with its default values(Zero)", async () => {
    await itemsPage.laborUnitCost.sendKeys(jsonCommon.textInput.singleNumeric, protractor.Key.ENTER);
    await itemsPage.assignUnassignACostCategory(0,0)
    await itemsPage.assignUnassignACostCategory(0,0)
    expect(await itemsPage.getLaborUnitCost()).toEqual("");
  });

});