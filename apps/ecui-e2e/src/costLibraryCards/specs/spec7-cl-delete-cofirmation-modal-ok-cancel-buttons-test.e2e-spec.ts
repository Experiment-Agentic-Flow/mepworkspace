import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const jsonCommon = require('../../common/testData/data.json');

describe("Cost library tile - Delete Confirmation Modal OK Button", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await costLibraryCardsPage.clickCLMoreButton(0);
    await costLibraryCardsPage.clickCLMoreDeleteOption(0);
  });

  afterEach(async () => {
    await costLibraryCardsPage.clickCancelButtonConfirmDeleteCLModal();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await browser.sleep(2000);
    await costLibraryCardsPage.clickCLMoreButton(0);
    await costLibraryCardsPage.clickCLMoreDeleteOption(0);
    await browser.sleep(2000);
  });

  afterAll(async () => {
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
  });

  it("Test01 - Ok button on the Confirm Delete CL should not be enabled upon typing something other than 'delete'", async () => {
    await browser.sleep(2000);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await costLibraryCardsPage.isOkButtonOnTheConfirmDeleteCLModalEnabled()).toBe(false);
  });

  it("Test02 - Ok button on the Confirm Delete CL should not be enabled upon entering a empty string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys("     ");
    expect(await costLibraryCardsPage.isOkButtonOnTheConfirmDeleteCLModalEnabled()).toBe(false);
  });

  it("Test03 - Ok button on the Confirm Delete CL should only be enabled upon entering 'delete'", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete, protractor.Key.TAB);
    expect(costLibraryCardsPage.isOkButtonOnTheConfirmDeleteCLModalEnabled()).toBe(true);
  });

  it("Test04 - Type delete text input field should be case insensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete.toString().toUpperCase(), protractor.Key.TAB);
    expect(costLibraryCardsPage.isOkButtonOnTheConfirmDeleteCLModalEnabled()).toBe(true);
  });

  it("Test05 - Leading and trailing spaces should be trimmed from type delete text input field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.deleteWithLeadingTrailingSpace, protractor.Key.TAB);
    expect(costLibraryCardsPage.getTypeDeleteTextInputFieldValue()).toBe(jsonCommon.textInput.delete);
  });

  it("Test06 - Clicking the Ok button after typing 'delete' into the type delete text input field should delete the CL Table", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await costLibraryCardsPage.clickCLDeleteConfModalDeleteButton();
    expect(await costLibraryCardsPage.getListOfCLTiles()).not.toContain(CLCreationGlobals.costLibraryName);
  });

  it("Test07 - Pressing the enter key after typing 'delete' into the type delete text input field should delete the WBS Table", async () => {
    await browser.sleep(2000);
    await costLibraryCardsPage.deleteCLByPressingEnterKeyAfterTypingInDeleteText();
    expect(await costLibraryCardsPage.getListOfCLTiles()).not.toContain(CLCreationGlobals.costLibraryName);
  });
});