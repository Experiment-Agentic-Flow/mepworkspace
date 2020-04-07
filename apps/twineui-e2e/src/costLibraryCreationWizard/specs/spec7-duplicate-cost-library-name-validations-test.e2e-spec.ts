import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page"
import {CLCardsGlobals} from "../../globals/cost-library-cards-global";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCLCreationData = require('../testData/data.json');

describe("Duplicate Cost Library name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.getAnyExistingCLName();
    await costLibraryCardsPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Make sure that the duplicate CL name error message is not displayed until the user tabs out of the CL name field", async () => {
    await browser.sleep(3000);
    await costLibraryCreationPage.enterCostLibraryname(CLCardsGlobals.existingCLName);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string for CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await costLibraryCreationPage.getNameErrorString()).toBe(jsonCLCreationData.errorString.duplicateCLName);
  });

  it("Test04 - Create button should be in the disabled state when there is a duplicate error in the CL name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - CL name should be case insensitive", async () => {
    await costLibraryCreationPage.enterCostLibraryname(CLCardsGlobals.existingCLName.toLocaleUpperCase());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Duplicate error message should disappear once the user rectifies the error in the CL name field", async () => {
    await costLibraryCreationPage.enterCostLibraryname();
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the create button is enabled once the user rectifies the duplicate error in the CL name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});
