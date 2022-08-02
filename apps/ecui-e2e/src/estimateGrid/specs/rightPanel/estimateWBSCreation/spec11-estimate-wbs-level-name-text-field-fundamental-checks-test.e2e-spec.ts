import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { browser, protractor } from 'protractor';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonWBSCreationData = require('../../../../wbsCreationWizard/testData/data.json');

describe('Estimate WBS level name fields fundamental validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(7);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Estimate WBS level name text input field should be user-editable', async () => {
    await estimateWbsCreationPage.editEstimateWBSLevelNameTextInputField(
      0,
      jsonWBSCreationData.textInput.wbsLevelNewName
    );
    await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList();
    expect(await EstimateWBSGlobals.estimateWBSLevelNames[0]).toBe(jsonWBSCreationData.textInput.wbsLevelNewName);
  });

  it('Test02 -  Estimate WBS level name should get reverted back to its default value even if the user clears the existing name and tabs out of it', async () => {
    await estimateWbsCreationPage.clearEstimateWBSLevelNameTextInputField(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await estimateWbsCreationPage.getExistingEstimateWBSLevelNamesList();
    expect(await EstimateWBSGlobals.estimateWBSLevelNames[0]).toBe(
      jsonWBSCreationData.expectedText.defaultWBSLevelNames[0]
    );
  });
});
