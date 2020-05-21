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

describe("cost category order in costs tab", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0, 0)
    await itemsPage.getCostCenterText(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
  });

  afterEach(async () => {
    await itemsPage.clickCostCategoryCombobox(0);
  })

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected - Case 1", async () => {
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems[0] + " (" + ItemsPageGlobals.costCenterName + ")").toEqual(ItemsPageGlobals.costsTabFieldLabelTexts[0]);
  });

  // it("Test02 - Verify the fields of Labor in cost tab", async () => {
  //   await itemsPage.getLaborFieldLabelTexts();
  //   expect(await ItemsPageGlobals.laborFieldLabelTexts).toEqual(jsonItems.costTypeTab.laborField);
  // });

  it("Test02 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected - Case 2", async () => {
    await itemsPage.assignUnassignACostCategory(0, 2);
    await browser.sleep(2000);
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems[2] + " (" + ItemsPageGlobals.costCenterName + ")").toEqual(ItemsPageGlobals.costsTabFieldLabelTexts[1]);
  });

  // it("Test04 - Verify the fields of subcontractor in cost tab", async () => {
  //   expect(await itemsPage.getSubcontractorFieldLabelTexts()).toEqual(ItemsPageGlobals.subcontractorFieldLabelTexts);
  // });

  it("Test03 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected - Case 3", async () => {
    await itemsPage.assignUnassignACostCategory(0, 1)
    await browser.sleep(2000);
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems[1] + " (" + ItemsPageGlobals.costCenterName + ")").toEqual(ItemsPageGlobals.costsTabFieldLabelTexts[1]);
  });

  // it("Test02 - Verify the fields of material in cost tab", async () => {
  //   expect(await itemsPage.getMaterialFieldLabelTexts()).toEqual(ItemsPageGlobals.materialFieldLabelTexts);
  // });


});