import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../../estimateCreationWizard/utils/create-estimate-helper.util"; 
import { EstimateRightPanelPage } from "../../../pages/right-panel.page";
import { DeleteEstimatesUtil } from "../../../../estimateLandingPage/utils/delete-estimate-helper.util";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { EstimateWBSCreationPage } from "../../../pages/estimate-wbs-creation.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonCommon = require('../../../../common/testData/data.json');

describe("Estimate wbs name text input field Min & max length validation", () => {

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

  it('Test01 - Make sure that estimate wbs name text input field has no min length restrictions', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(generateUniqueName(1));
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomRed()).toBe(false);
  });

  it('Test02 - Estimate wbs name text input field has to accept upto 100 characters', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(generateUniqueName(35));
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - Estimate wbs name text input field must be no more than 35 characters', async () => {
    await estimateWbsCreationPage.editEstimateWBSName(generateUniqueName(36));
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomRed()).toBe(true);
  });

  it('Test04 - Verify the max length error string displayed under estimate wbs name text input field', async () => {
    expect(await estimateWbsCreationPage.getEstimateWBSNameErrorString()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it('Test05 - Create button should be in the disabled state when there is a max length error in the estimate wbs name text input field', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test06 - On clearing the 36th character, max length error message has to disappear', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await estimateWbsCreationPage.isEstimateWBSNameTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test07 - Create button should get enabled once the user rectifies the max length rror', async () => {
    expect(await estimateWbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});