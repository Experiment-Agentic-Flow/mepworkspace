import { browser } from 'protractor';
import { EstimateRightPanelPage } from '../../estimateGrid/pages/right-panel.page';
import { EstimateWBSLandingPage } from '../pages/estimate-wbs-landing.page';
import { EstimateWBSGlobals } from '../../globals/estimate-wbs-globals';
import { browserWaitUntilElementIsClickable, waitForTextToBePresentInElement } from '../../common/utils/browser-wait-helper.util';
import { EstimateGridPage } from '../pages/estimate-grid.page';
import { EstimateWBSCreationPage } from '../pages/estimate-wbs-creation.page';

const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const estimateGridPage = new EstimateGridPage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

export class CreateEstimateWBSUtil {
  static timeout = 30000;

  public async createNewEstimateWBS(noOfHierarchyLevelsToBeAdded: number = 3) {
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.editEstimateWBSName();
    await estimateWbsCreationPage.editEstimateWBSHierarchyLevels(noOfHierarchyLevelsToBeAdded);
    await estimateWbsCreationPage.getEstimateWBSHierarchyLevels();
    await estimateWbsCreationPage.clickEstimateWBSCreateButton();
    await waitForTextToBePresentInElement(
      estimateWBSLandingPage.estimateWBSNameBreadcrumb,
      EstimateWBSGlobals.estimateWBSName.toLocaleUpperCase()
    );
  }

  public async createMultipleEstimateWBSes(numberOfEstimates: number = 3) {
    for (let i = 0; i < numberOfEstimates; i++) {
      await this.createNewEstimateWBS();
      await estimateWBSLandingPage.clickEstimateWBSBreadcrumb();
      await browserWaitUntilElementIsClickable(estimateGridPage.addItems, CreateEstimateWBSUtil.timeout);
    }
  }
}
