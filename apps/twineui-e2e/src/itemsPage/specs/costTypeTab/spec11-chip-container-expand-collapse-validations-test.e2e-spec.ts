import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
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

describe("cost center chip container expand collapse validations", () => {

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

  it("Test02 - User should be able to add a new cost center by hitting ENTER after he/she completes typing text", async () => {
    await itemsPage.costCenterTextBox.sendKeys(jsonItems.inputText.input30Characters, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(1)).toBe(jsonItems.inputText.input30Characters);
  });

  it("Test03 - User should be able to add a new cost center by hitting TAB after he/she completes typing text", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter2, protractor.Key.TAB);
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(2)).toBe(jsonItems.inputText.costCenter2);
  });

  it("Test04 - User should be able to add a new cost center by clicking elsewhere after he/she completes typing text", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter3);
    await itemsPage.clickCostCenterFieldLabelText();
    await browser.sleep(3000);
    expect(await itemsPage.getCostCenterText(3)).toBe(jsonItems.inputText.costCenter3);
  });

  // Remove the first four specs and do the prework in the before all part

  it("Test05 - User should be able to view expand/collapse icon when the number of cost centers exceeds the width of the container", async () => {
    expect(await itemsPage.isCCContainerExpanded()).toBe(true);
  });

  it("Test06 - The user should be able to collapse the cost center container by clicking on the respective expand/collapse icon", async () => {
    await itemsPage.clickCCContainerExpandCollapseIcon();
    expect(await itemsPage.isCCContainerCollapsed()).toBe(true);
  });

  it("Test07 - The cost center container which is in the collapsed state should get expanded as soon as the user clicks the add cost center button", async () => {
    await itemsPage.clickAddCostCenterButton();
    expect(await itemsPage.isCCContainerExpanded()).toBe(true);
  });

  // Add one more Test for Clicking expand/collapse icon on cost center container should expand the container

  it("Test08 - Verify whether the user is able to expand/collapse the cost center container when there is an error in the add cost center text input field", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter2, protractor.Key.TAB);
    await itemsPage.clickCCContainerExpandCollapseIcon();
    expect(await itemsPage.isCCContainerCollapsed()).toBe(true);
  });


});