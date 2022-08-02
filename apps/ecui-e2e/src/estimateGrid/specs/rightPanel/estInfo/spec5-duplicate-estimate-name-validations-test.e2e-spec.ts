import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { EstimateCreationGlobals } from "../../../../globals/estimate-creation-global";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { async } from "q";
import { browser, protractor } from "protractor";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { EstimateInfoPage } from"../../../pages/estimate-info.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateInfoPage = new EstimateInfoPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const naviagateToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateCreationData = require('../../../../estimateCreationWizard/testData/data.json');

describe("Estimate name duplicate check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviagateToAnEstimateUtil.navigateToAnEstimate(1);
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate Estimate name error message is not displayed until the user tabs out of the name field", async () => {
    await estimateInfoPage.editEstimateName(EstimateCreationGlobals.estimateName);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the estimate name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateInfoPage.getEstimateNameErrorString()).toBe(jsonEstimateCreationData.errorString.duplicateEstimateName);
  });

  it("Test04 - Estimate name should be case insensitive", async () => {
    await estimateInfoPage.editEstimateName(EstimateCreationGlobals.estimateName.toLocaleLowerCase());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test05 - Duplicate estimate name error message should disappear once the user rectifies the error", async () => {
    await estimateInfoPage.editEstimateName();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await estimateInfoPage.isEstimateNameFieldBorderBottomRed()).toBe(false);
  });

});