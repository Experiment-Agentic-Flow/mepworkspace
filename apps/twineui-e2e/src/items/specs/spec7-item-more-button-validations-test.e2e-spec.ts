import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

describe("More button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await browserWaitUntilVisibilityOf(this.costLibraryName, 40000);
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode(jsonItems.inputText.itemCode);
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await itemsPage.clickMoreButton(0);
    await itemsPage.getMoreMenuItems();
    expect(await itemsPage.getMoreMenuItems()).toContain(jsonItems.expectedText.duplicateText, jsonItems.expectedText.duplicateText);
  });

  it("Test02 - Verify that the user is able to close the more drop down by clicking on the More Icon once again ", async () => {
    await itemsPage.clickMoreButton(0);
    expect(await itemsPage.isMoreMenuDisplayed(0)).toBe(false);
  });

  it("Test03 - Verify that the user is able to access more menu by hitting Arrow Down key when More Icon has focus ", async () => {
    await itemsPage.clickMoreButton(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN);
    expect(await itemsPage.isMoreMenuHavingOnHoverState(0)).toBe(true);
  });

  it("Test04 - Verify that the user is able to get rid of the More drop down by clicking away from it ", async () => {
    await itemsPage.clickCostLibraryName();
    expect(await itemsPage.isMoreMenuDisplayed(0)).toBe(false);
  });

});