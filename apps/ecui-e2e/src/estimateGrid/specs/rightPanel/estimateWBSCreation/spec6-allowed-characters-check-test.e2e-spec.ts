import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util"; 
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { EstimateWBSCreationPage } from "../../../pages/estimate-wbs-creation.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonCommon = require('../../../../common/testData/data.json');

describe("Estimate WBS name text input field allowed characters search", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the estimate WBS name text input field', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await estimateWbsCreationPage.getEstimateWBSNameInputText();
    expect(EstimateWBSGlobals.estimateWBSName).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - Estimate WBS name text input field should accept alphanumeric characters', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(generateUniqueName(20, 'alphanumericCharacters'));
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Estimate WBS name text input field should accept all the special characters', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(jsonCommon.textInput.specialCharacters);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

});