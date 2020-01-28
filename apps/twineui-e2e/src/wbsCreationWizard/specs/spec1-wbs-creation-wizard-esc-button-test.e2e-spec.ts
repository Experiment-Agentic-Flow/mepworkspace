import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const librariesPage = new LibrariesPage();
const wbsCreationPage = new WBSCreationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Esc button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Clicking the Esc button should close the WBS creation wizard @smoke", async () => {
    await wbsCreationPage.clickEscButton();
    expect(await librariesPage.isAddCostLibraryButtonDisplayed()).toBe(true);
  });

  it("Test02 - Pressing the Esc key(keyboard) should close the WBS creation wizard", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ESCAPE);
    expect(await librariesPage.isAddCostLibraryButtonDisplayed()).toBe(true);
  });

  it("Test03 - Verify the Esc button text", async () => {
    expect(await wbsCreationPage.getEscButtonText()).toBe(jsonCommon.expectedText.escButtonText);
  });

});