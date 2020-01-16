import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Duplicate item code validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode();
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await itemsPage.clickMoreButtonOfAnItemRow();
    await itemsPage.getDropDownListItemTextOfNewlyAddedItemRow();
    expect(await itemsPage.getDropDownListItemTextOfNewlyAddedItemRow()).toContain(jsonItems.expectedText.duplicateText, jsonItems.expectedText.duplicateText);
  });

  it("Test02 - Verify that the user is able to close the more drop down by clicking on the More Icon once again ", async () => {
    await itemsPage.clickMoreButtonOfAnItemRow();
    expect(await itemsPage.isItemMoreButtonDropdownDisplayed()).toBe(false);
  });

  it("Test03 - Verify that the user is able to access more drop down by hitting Arrow Down key when More Icon has focus ", async () => {
    await itemsPage.clickMoreButtonOfAnItemRow();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN);
    expect(await itemsPage.isMoreButtonListItemHighlightedOnHovering()).toBe(true);
  });

  it("Test04 - Verify that the user is able to get rid of the More drop down by clicking away from it ", async () => {
    await itemsPage.clickTableColumnHeader();
    expect(await itemsPage.isItemMoreButtonDropdownDisplayed()).toBe(false);
  });

});