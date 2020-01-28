import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { SLTGlobals } from "../../globals/system-level-table-global";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("Duplicate WBS name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.getTheNameOfAnyExistingWBSTable();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Make sure that the duplicate WBS name error message is not displayed until the user tabs out of the name field", async () => {
    await browser.sleep(3000);
    await wbsCreationPage.enterNewWBSName(SLTGlobals.anyExistingWBSTableName);
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await wbsCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await wbsCreationPage.getNameErrorString()).toBe(jsonWBSCreationData.errorString.duplicateWBSName);
  });

  it("Test04 - Create button should be in the disabled state when there is a duplicate name error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - WBS name should be case insensitive", async () => {
    await wbsCreationPage.editWBSName(SLTGlobals.anyExistingWBSTableName.toLocaleUpperCase());
    expect(await wbsCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Duplicate error message should disappear once the user rectifies the error", async () => {
    await wbsCreationPage.enterNewWBSName();
    expect(await wbsCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the create button is enabled once the user rectifies the duplicate name error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});