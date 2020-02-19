import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

describe("Blank item code validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {

  });

  it("Test01 - The user should not be allowed to tab out from the Item code field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test02 - Verify the error string thrown for mandatory field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - Verify that item row count does not increase when the user tries to add another line item before saving the existing one", async () => {
    await itemsPage.clickAddItemButton();
    expect(await itemsPage.getItemRowCount()).toBe(1);
  });

  it("Test04 - Description field should be in the disabled state until the user enters an item code", async () => {
    expect(await itemsPage.isDescriptionFieldEnabled()).toBe(false);
  });

  it("Test05 - Units dropbox field should be in the disabled state until the user enters an item code", async () => {
    expect(await itemsPage.isUnitsDropboxFieldEnabled()).toBe(false);
  });

  // it("Test06 - Formula dropbox field should be in the disabled state until the user enters an item code", async () => {
  //   expect(await itemsPage.isFormulaDropboxFieldEnabled()).toBe(false);
  // }); 

  it("Test07 - Cost category dropbox field should be in the disabled state until the user enters an item code", async () => {
    expect(await itemsPage.isCostCategoryFieldEnabled()).toBe(false);
  }); 

  it("Test08 - Make sure that the user is able to access other components in the page when there is an error in the item code field", async () => {
    await itemsPage.isChipInSelectedState(0);
    await itemsPage.selectUnselectCcChip(0);
    expect(await itemsPage.isChipInUnSelectedState(0)).toBe(true);
  });

  it("Test09 - Make sure user is able to delete a row before saving", async () => {
    await itemsPage.clickMoreDelete(0);
    expect(await browserWaitUntilInvisibilityOf(itemsPage.snackbar, 20000));
  });
})