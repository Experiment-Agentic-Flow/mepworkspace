import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../../unitsTable/pages/units-table.page";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const unitsTablePage = new UnitsTablePage();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Create button validations", () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandUnits();
    await systemLevelTablePage.clickUnitsTable();
    await unitsTablePage.getUnitsList();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test02 - Clicking the create button should take the user to Estimate page @smoke", async () => {
    await estimateCreationPage.clickCreateButton();
    // expect(await wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toBe(WBSGlobals.wbsName.toLocaleUpperCase());
  });

});