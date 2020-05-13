import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { generateRandomDecimalValue } from "apps/twineui-e2e/src/common/utils/name-helper.util";
import { protractor } from "protractor";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../../common/testData/data.json');


describe("cost center filter validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenter();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,1);
    await itemsPage.laborUnitCost.sendKeys(jsonCommon.textInput.singleNumeric, protractor.Key.ENTER);

  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the cost type tab has information about cost category", async () => {
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costsTabFieldLabelTexts);
  });

  it("Test02 - Verify whether user is able to deselect a cost center chip", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.verifyCostCenterChipIsInDeSelectedState(0)).toBe(true);
  });

  it("Test03 - De-selecting a cost center chip should not remove the respective cost center chip from the settings panel", async () => {
    await itemsPage.getCostCenterText(0);
    await itemsPage.clickGearIcon();
    expect(await itemsPage.getCostCenterChipTextGearPanel(0)).toBe(ItemsPageGlobals.costCenterName);
  });

  it("Test04 - Selecting back a de-selected cost center chip should change the respective chip to display its selected state", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.verifyCostCenterChipIsInSelectedState(0)).toBe(true);
  });

  it("Test05 - Selecting back a de-selected cost center chip should populate the previous value in the unit cost", async () => {
    expect(await itemsPage.getLaborUnitCost()).toEqual(jsonCommon.textInput.singleNumeric);
  });
});