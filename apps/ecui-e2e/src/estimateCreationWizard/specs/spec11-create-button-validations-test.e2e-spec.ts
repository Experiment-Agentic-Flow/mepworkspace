import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteEstimatesUtil } from "../../estimateLandingPage/utils/delete-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../../unitsTable/pages/units-table.page";
import { EstimateGridPage } from "../../estimateGrid/pages/estimate-grid.page";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { browser } from "protractor";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const unitsTablePage = new UnitsTablePage();
const systemLevelTablePage = new SystemLevelTablePage();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Create button validations", () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
    await estimateCreationPage.getEstimateName();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the create button should take the user to Estimate page @smoke", async () => {
    await estimateCreationPage.clickCreateButton();
    // await browser.sleep(4000);
    expect(await estimateGridPage.getEstimateName()).toBe(EstimateCreationGlobals.estimateName.toUpperCase());
  });

});