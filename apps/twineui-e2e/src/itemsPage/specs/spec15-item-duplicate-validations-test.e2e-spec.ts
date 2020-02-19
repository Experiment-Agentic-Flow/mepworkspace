import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";


const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../itemsPage/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Item Duplicate validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithAWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0);
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.itemDescription, protractor.Key.TAB);
    await itemsPage.getDescriptionText(0);
    await itemsPage.getCostsTabFieldLabelTexts();
    await itemsPage.clickUnitsCombobox(0);
    await itemsPage.assignAnUnit(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.assignUnassignACostCategory(0);
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking the duplicate option should add a duplicate row", async () => {
    await browser.sleep(3000);
    await itemsPage.clickMoreDuplicate(0);
    expect(await itemsPage.getItemRowCount()).toBe(2);
  });

  it("Test02 - Make sure the duplicated row is in expanded state", async () => {
    expect(await itemsPage.isItemRowExpanded(0)).toBe(true);
  });

  it("Test03 - Ensure that the wbs tab information is duplicated upon duplicating an item row", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.itemCode1, protractor.Key.TAB);
    await itemsPage.getWbsChipText(0);
    await itemsPage.getWbsTabLabelText(0);
    expect(await ItemsPageGlobals.wbsLabel).toBe(ItemsPageGlobals.wbsChipText);
  });

  it("Test04 - Ensure that the cost type tab information is duplicated upon duplicating an item row", async () => {
    await itemsPage.clickCostsTab(0);
    await itemsPage.getCostsTabFieldLabelTexts();
    await itemsPage.clickExpandCollapseIcon(0);
    await itemsPage.getCostCategoryComboBoxValue(0);
    expect(await ItemsPageGlobals.costsTabFieldLabelTexts).toEqual(ItemsPageGlobals.costCategoryComboboxValue);
  });

  it("Test05 - Ensure that the description is duplicated", async () => {
    expect(await itemsPage.compareDuplicateDescriptionValue(0,1)).toBe(true);
    // await itemsPage.getDescriptionText(0);
    // expect(await itemsPage.itemDescriptionInputText.get(1).getText()).not.toBe(ItemsPageGlobals.itemDescription); 
  });

  it("Test06 - Ensure that the units value is duplicated", async () => {
    expect(await itemsPage.compareDuplicateUnitsValue(0,1)).toBe(true);
  });

  it("Test07 - Ensure that the cost category value is duplicated", async () => {
    expect(await itemsPage.compareDuplicateCCValue(0,1)).toBe(true);
  });

  it("Test08 - Verify whether the user is able edit the description for the duplicated row ", async () => {
    await itemsPage.clickDescriptionField(1);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getDescriptionText(1)).not.toBe(jsonItems.inputText.itemDescription);
  });

  it("Test09 - Verify whether the user is able to edit the unit field for the duplicated row ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await itemsPage.getUnitsComboBoxValue(1)).toBe(ItemsPageGlobals.unitsComboboxValue);
  });

  it("Test10 - Verify whether the user is able edit the cost category for the duplicated row ", async () => {
    await itemsPage.clickCostCategoryCombobox(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await itemsPage.getCostCategoryComboBoxValue(1)).toBe(ItemsPageGlobals.costCategoryComboboxValue);
  });

  it("Test11 - Verify whether the user is able to delete the duplicated row", async () => {
    await itemsPage.clickMoreDelete(1);
    expect(await itemsPage.getItemRowCount()).toBe(1);
  });
});