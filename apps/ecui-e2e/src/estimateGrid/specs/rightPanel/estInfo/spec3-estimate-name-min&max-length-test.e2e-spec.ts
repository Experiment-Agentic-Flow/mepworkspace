import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateInfoPage } from"../../../pages/estimate-info.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateInfoPage = new EstimateInfoPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../../common/testData/data.json');

describe("Min & Max length validations", () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that Estimate name field has no min length restrictions", async () => {
    await estimateInfoPage.editEstimateName(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB); 
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Estimate name field has to accept upto 256 characters", async () => {
    await estimateInfoPage.editEstimateName(generateUniqueName(256));
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomBlue()).toBe(true);
  })

  it("Test03 - Estimate name field must be no more than 256 characters long", async () => {
    await estimateInfoPage.editEstimateName(generateUniqueName(300));
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    expect(await estimateInfoPage.getEstimateNameErrorString()).toBe(jsonCommon.errorString.maxLength256char);
  });

  it("Test05 - On clearing the 257th character, max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomBlue()).toBe(true);
  });

});