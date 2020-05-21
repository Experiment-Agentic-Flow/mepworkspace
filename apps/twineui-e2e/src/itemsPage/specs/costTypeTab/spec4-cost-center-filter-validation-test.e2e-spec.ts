import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { generateRandomDecimalValue, generateUniqueName } from "../../../common/utils/name-helper.util";
import { protractor } from "protractor";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonCommon = require('../../../common/testData/data.json');

const laborConversion: any = Number(generateUniqueName(1, "numeric"));
const laborRate: any = Number(generateUniqueName(1, "numeric"));
const laborUnitCost = laborConversion * laborRate;

describe("cost center filter validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,0);
    await itemsPage.enterConversion(0, laborConversion);
    await itemsPage.enterRate(0, laborRate);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the cost type tab has information about cost category", async () => {
    await itemsPage.getCostCenterText(0);
    await itemsPage.getCostsTabFieldLabelTexts(); 
    expect(await itemsPage.getCostsTabFieldLabelTexts()).toEqual(ItemsPageGlobals.costsTabFieldLabelTexts);
  });

  it("Test02 - Verify whether user is able to deselect a cost center chip", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.verifyCostCenterChipIsInDeSelectedState(0)).toBe(true);
  });

  it("Test03 - When the user turns a cost center filter off the respective cost center should disappear from the cost type Tab", async () => {
      expect(await itemsPage.isNoCostFieldsDisplayed(0)).toBe(true);
  });

  it("Test04 - De-selecting a cost center chip should not remove the respective cost center chip from the settings panel", async () => {
    await itemsPage.getCostCenterText(0);
    await itemsPage.clickGearIcon();
    expect(await itemsPage.getCostCenterChipTextGearPanel(0)).toBe(ItemsPageGlobals.costCenterName);
  });

  it("Test05 - Selecting back a de-selected cost center chip should change the respective chip to display its selected state", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.verifyCostCenterChipIsInSelectedState(0)).toBe(true);
  });

  it("Test06 - Selecting back a de-selected cost center chip should populate the previous value in the unit cost", async () => {
    expect(await itemsPage.getTheLaborValueOfProductivityRateUnitCostGrandUnitCost(0)).toEqual([laborConversion,laborRate,laborUnitCost,laborUnitCost]);
  });
});