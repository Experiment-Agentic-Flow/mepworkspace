import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteEstimatesUtil } from "../../estimateLandingPage/utils/delete-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { async } from "q";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { EstimateCreationGlobals } from '../../globals/estimate-creation-global';

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Blank project size validations", () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon clearing the Project Size no error message should be displayed", async () => {
    estimateCreationPage.editProjectSize(Number(generateUniqueName(18, "numeric")));
    estimateCreationPage.clearProjectSize();
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test02 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test03 - The user should be allowed to tab out from the Project Size field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});