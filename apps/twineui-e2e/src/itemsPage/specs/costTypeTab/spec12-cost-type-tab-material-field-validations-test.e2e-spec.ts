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

describe("cost type tab material field validations", () => {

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

  it("Test01 - Verify whether user is able to select Material from the cost category dropdown", async () => {
    await itemsPage.assignUnassignACostCategory(0,2);
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costsTabFieldLabelTexts);
  });

  it("Test02 - Verify the fields of material in cost tab", async () => {
    expect(await itemsPage.getMaterialFieldLabelTexts()).toEqual(ItemsPageGlobals.materialFieldLabelTexts);
  });

  it("Test03 - Verify the calculation of unit cost for material", async () => {
    expect(await itemsPage.calculateMaterialUnitCostForGivenRateConversionAndWaste(3, 7, 2)).toEqual(itemsPage.getMaterialUnitCost());
  });

  it("Test04 - Make sure that the grand unit cost is updated - Case 1", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getMaterialUnitCost());
  });

  it("Test05 - Verify the change in unit cost when the user edits a field", async () => {
    expect(await itemsPage.calculateMaterialUnitCostForGivenRateConversionAndWaste(2, 5, 2)).toEqual(itemsPage.getMaterialUnitCost());
  });

  it("Test06 - Make sure that the grand unit cost is updated - Case 2", async () => {
    expect(await itemsPage.getGrandUnitCost()).toEqual(itemsPage.getMaterialUnitCost());
  });


  // it("Test06 - Calculate productivity for a given unit cost, rate and waste", async () => {
  //   expect(await itemsPage.calculateMaterialProductivityForGivenUnitCostRateAndWaste(1,2,3)).toEqual(itemsPage.getEquipmentProductivity());
  // });

});