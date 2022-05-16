import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { async } from "q";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { EstimateCreationGlobals } from "../../../../globals/estimate-creation-global";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { EstimateInfoPage } from"../../../pages/estimate-info.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateInfoPage = new EstimateInfoPage();

const jsonCommon = require('../../../../common/testData/data.json');

describe("Blank Estimate name validations", () => {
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

  it("Test01 - Upon clearing the Estimate name no error message should be displayed", async () => {
    await estimateInfoPage.clearEstimateName();
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The user should not be allowed to tab out from the Estimate name field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the required field error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateInfoPage.getEstimateNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test04 - The user should be allowed to access other components in the panel when there is an error in the estimate name field", async () => {
    const numericInput = await Number(generateUniqueName(4, "numeric"));
    await estimateInfoPage.editProjectSize(numericInput);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateInfoPage.getProjectSize()).toBe(numericInput);
  });

  it("Test05 - Make sure that the required field error is still retained with the Estimate name field", async () => {
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Estimate info panel should contain the previous valid entry when the user reopens the panel", async () => {
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
    expect(await estimateInfoPage.getEstimateName()).toBe(EstimateCreationGlobals.estimateName);
  });

})