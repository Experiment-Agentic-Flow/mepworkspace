import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util'; 
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser, protractor } from 'protractor';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { generateUniqueName } from '../../../../common/utils/name-helper.util';
import { async } from 'q';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

describe('Estimate WBS expand collapse validations', () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });
  
  it('Test01 - Estimate WBS node in the expanded state should get collapsed when the user adds a new sibling', async () => {
    await estimateWBSLandingPage.clickAddChildLevelButton(0);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4) , protractor.Key.TAB, protractor.Key.TAB);
    await browser.sleep(4000);
    expect(await estimateWBSLandingPage.isEstimateWBSItemRowCollapsed(1)).toBe(true);
  });

  it('Test02 - The user should be able to expand the estimate WBS node by clicking the corresponding expand/collapse icon', async () => {
    await estimateWBSLandingPage.clickExpandCollapseIcon(1);
    expect(await estimateWBSLandingPage.isEstimateWBSItemRowExpanded(1)).toBe(true);
  });

  it('Test03 - The user should be able to collapse the estimate WBS node by clicking the corresponding expand/collapse icon', async () => {
    await estimateWBSLandingPage.clickExpandCollapseIcon(0);
    expect(await estimateWBSLandingPage.isEstimateWBSItemRowCollapsed(0)).toBe(true);
  }); 

  it('Test04 - Make sure that the estimate WBS node is expanded in the order in which it was collpased', async () => {
    await estimateWBSLandingPage.clickExpandCollapseIcon(0);
    expect(await estimateWBSLandingPage.isEstimateWBSItemRowExpanded(1)).toBe(true);
  });

});