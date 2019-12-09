import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";

const jsonWBSItemsData = require('../testData/data.json');

const systemLevelTablePage = new SystemLevelTablePage();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();

describe("Verify the UX of WBS Landing Page", () => {

  beforeAll(async () => {

    await loginIfUserIsNotAlreadyLoggedIn();

    await systemLevelTablePage.selectWBSFromNewTable();

    await createNewWBSUtil.createNewWBS(7);

  });

  afterAll(async () => {

    await leftNavigationPage.selectCostLibrariesFromLeftNav();

  });

  it("Test 01 - Verify the presence of breadcrumb", async () => {

    expect(wbsItemsPage.getBreadcrumbText()).toBe(jsonWBSItemsData.expectedText.breadcrumbText);

  });

  it("Test 02 - Verify the presence of gear icon", async () => {

    expect(wbsItemsPage.isGearIconDisplayed()).toBe(true);

  });

  it("Test 03 - Verify the presence of add level button", async () => {

    expect(wbsItemsPage.isAddLevelButtonDisplayed()).toBe(true);

  });

  it("Test 04 - By default, Add level button should be in the disabled state", async () => {

    expect(wbsItemsPage.isAddLevelButtonDisabled()).toBe(true);

  });

  it("Test 05 - Verify the add level button text", async () => {

    expect(wbsItemsPage.getAddLevelButtonText()).toBe(jsonWBSItemsData.expectedText.addLevelButtonText);

  });

  it("Test 06 - Verify the code column header text", async () => {

    expect(wbsItemsPage.getCodeColumnHeaderText()).toBe(jsonWBSItemsData.expectedText.codeColumnHeader);

  });

  it("Test 07 - Verify the description column header text", async () => {

    expect(wbsItemsPage.getDescriptionColumnHeaderText()).toBe(jsonWBSItemsData.expectedText.descriptionColumnHeader);

  });

  it("Test 8 - Default level row should display its edit status", async () => {

    expect(wbsItemsPage.getLevelRowBackgroundColor(0)).toBe(jsonWBSItemsData.colourCode.levelRowEditStatus);

  });

  it("Test 9 - Ensure that the initial code field has the cursor focus", async () => {

    expect(wbsItemsPage.isBlueBorderBottomDisplayedForCodeField()).toBe(true);

  });

  it("Test 10 - Name of WBS from creation wizard should be populated in the breadcrumb", async () => {

    expect(wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toBe(WBSGlobals.wbsName);

  });

  it("Test 11 - Hierarchy levels applied shown under the breadcrumb should match the actual value", async () => {

    expect(wbsItemsPage.getHierarchyLevelsApplied()).toEqual(WBSGlobals.appliedWBSLevels);

  });

  it("Test 12 - Expand/Collapse icon for the default level row should not be displayed until the user adds at least one child to it", async () => {

    expect(wbsItemsPage.isExpandCollapseIconDisplayed(0)).toBe(false);

  });

});