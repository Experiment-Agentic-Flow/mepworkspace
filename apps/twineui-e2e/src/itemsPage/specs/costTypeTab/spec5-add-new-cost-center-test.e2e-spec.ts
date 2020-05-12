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

  it("Test02 - User should be able to see a textbox with cursor focus upon hitting ENTER key over + Add cost center icon", async () => {
    await itemsPage.clickCostCenterFieldLabelText();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    await itemsPage.isCostCenterTextBoxDisplayed();
    expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - User should be able to see a textbox with cursor focus upon hitting SPACE key over + Add cost center icon", async () => {
    await itemsPage.clickCostCenterFieldLabelText();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.SPACE);
    expect(await itemsPage.isCostCenterTextBoxDisplayed()).toBe(true);
    // expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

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

  it("Test07- User should be able to add a new cost center by clicking away from the textbox after he/she completes typing text", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await itemsPage.clickCostCenterFieldLabelText();
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(3)).toBe(jsonCommon.textInput.delete);
  });

  it("Test08- User should not be able to add blank cost center", async () => {
    await itemsPage.retrieveCostCenterChipCountBeforeAdditionDeletion();
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys("  ", protractor.Key.ENTER);
    expect(ItemsPageGlobals.costCenterChipCountBeforeAdditionDeletion).toEqual(itemsPage.retrieveCostCenterChipCountAfterAdditionDeletion());
  });

});