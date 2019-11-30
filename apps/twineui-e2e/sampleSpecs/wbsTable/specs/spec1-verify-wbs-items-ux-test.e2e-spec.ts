import { LoginPage } from "../../authenticate/pages/login.page";
import { browser } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { WBSGlobals } from "../../globals/wbs-global";

const jsonCommon = require('../../common/testData/data.json')
const jsonWBSItemsData = require('../testData/data.json')

const params = browser.params;
const loginPage = new LoginPage();
const systemLevelTablePage = new SystemLevelTablePage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();

describe("Verify the UX of WBS Landing Page", () => {

  beforeAll(async () => {

    await loginPage.login(params.username, params.password);

    await systemLevelTablePage.selectWBSFromNewTable();

    await createNewWBSUtil.createNewWBS(7);

  });

  afterAll(async () => {

  });

  it("Test 1 - Verify the presence of breadcrumb", async () => {

    expect(wbsItemsPage.getBreadcrumbText()).toBe(jsonWBSItemsData.expectedText.breadcrumbText);

  });

  it("Test 2 - Verify the presence of gear icon", async () => {

    expect(wbsItemsPage.isGearIconDisplayed()).toBe(true);

  });

  it("Test 3 - Verify the presence of add level button", async () => {

    expect(wbsItemsPage.isAddLevelButtonDisplayed()).toBe(true);

  });

  it("Test 4 - Verify the add level button text", async () => {

    expect(wbsItemsPage.getAddLevelButtonText()).toBe(jsonWBSItemsData.expectedText.addLevelButtonText);

  });

  it("Test 5 - Verify the code column header text", async () => {

    expect(wbsItemsPage.getCodeColumnHeaderText()).toBe(jsonWBSItemsData.expectedText.codeColumnHeader);

  });

  it("Test 6 - Verify the description column header text", async () => {

    expect(wbsItemsPage.getDescriptionColumnHeaderText()).toBe(jsonWBSItemsData.expectedText.descriptionColumnHeader);

  });

  it("Test 7 - Default level row should display its edit status", async () => {

    expect(wbsItemsPage.getLevelRowBackgroundColor(0)).toBe(jsonWBSItemsData.colourCode.levelRowEditStatus);

  });

  it("Test 8 - Ensure that the initial code field has the cursor focus", async () => {

    expect(wbsItemsPage.getCodeFieldBorderBottomColor()).toBe(jsonCommon.borderBottomRgb.blueBorderBottom);

  });

  it("Test 9 - Name of WBS from creation wizard should be populated in the breadcrumb", async () => {

    expect(wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toBe(WBSGlobals.wbsName);

  });

  it("Test 10 - Hierarchy levels applied shown under the breadcrumb should match actual value", async () => {

    expect(wbsItemsPage.getHierarchyLevelsApplied()).toEqual(WBSGlobals.appliedWBSLevels);

  });

  it("Test 11 - Default level row should not be displayed with expand/collapse icon until the user adds at least one child to it", async () => {

    expect(wbsItemsPage.isExpandCollapseIconDisplayed(0)).toBe(false);

  });

});