import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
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
const navigateToCLUtil = new NavigateToCLUtil();

describe("cost type tab subcontractor field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify whether user is able to select subcontractor from the cost category dropdown", async () => {
    await itemsPage.assignUnassignACostCategory(0,3);
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costsTabFieldLabelTexts);
  });

  it("Test02 - Verify the fields of subcontractor in cost tab", async () => {
    expect(await itemsPage.getSubcontractorFieldLabelTexts()).toEqual(ItemsPageGlobals.subcontractorFieldLabelTexts);
  });

  it("Test03 - Verify the calculation of unit cost for subcontractor", async () => {
    expect(await itemsPage.enterSubcontractorConversion(10)).toEqual(itemsPage.getSubcontractorUnitCost());
  });

  it("Test04 - Make sure that the grand unit cost is updated - Case 1", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getSubcontractorUnitCost());
  });

  it("Test05 - Verify the change in unit cost when the user edits a field", async () => {
    expect(await itemsPage.enterSubcontractorConversion(20)).toEqual(itemsPage.getSubcontractorUnitCost());
  });

  it("Test06 - Make sure that the grand unit cost is updated - Case 2", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getLaborUnitCost());
  });

  it("Test07 - Calculate productivity for a given unit cost", async () => {
    expect(await itemsPage.calculateSubcontractorProductivityForGivenUnitCost(5)).toEqual(itemsPage.getLaborProductivity());
  });
});