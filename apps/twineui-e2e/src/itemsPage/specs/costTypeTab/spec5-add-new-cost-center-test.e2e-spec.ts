import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { generateUniqueName } from "../../../../../twineui-e2e/src/common/utils/name-helper.util";
import { browserWaitUntilVisibilityOf } from "common_e2e_files/utils/browser-wait-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');


describe("add new cost center validations", () => {

  // Rename this file to Add cost center button validation

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenter();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to see a textbox with cursor focus upon clicking + Add cost center icon", async () => {
    await itemsPage.clickAddCostCenterButton();
    expect(await itemsPage.isCostCenterTextBoxDisplayed()).toBe(true);
  });

  // Remove everything except spec 1

  it("Test04- User should be able to add a new cost center by hitting ENTER after he/she completes typing text", async () => {
    await itemsPage.costCenterTextBox.sendKeys(jsonItems.inputText.costCenter1, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(1)).toBe(jsonItems.inputText.costCenter1);
  });

  it("Test05- Verify that newly created cost center chip is in enabled state", async () => {
    expect(await itemsPage.verifyCostCenterChipIsInEnabledState(1)).toBe(true);
  });

  it("Test06- User should be able to add a new cost center by hitting TAB after he/she completes typing text", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter2, protractor.Key.TAB);
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(2)).toBe(jsonItems.inputText.costCenter2);
  });

  // Create a separate spec file for 4, 5 and 6 and name it as adding new cost center from cost center container and its impact on cost type tab

  it("Test08- User should not be able to add blank cost center", async () => {
    await itemsPage.retrieveCostCenterChipCountBeforeAdditionDeletion();
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys("  ", protractor.Key.ENTER);
    expect(ItemsPageGlobals.costCenterChipCountBeforeAdditionDeletion).toEqual(itemsPage.retrieveCostCenterChipCountAfterAdditionDeletion());
  });

  // Mark spec 8 as manual test

});