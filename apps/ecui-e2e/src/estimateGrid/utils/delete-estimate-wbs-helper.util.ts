import{ EstimateWBSCreationPage } from '../pages/estimate-wbs-creation.page';
import { EstimateRightPanelPage } from '../pages/right-panel.page';

const estimateWbsCreationPage = new EstimateWBSCreationPage();
const estimateRightPanelPage = new EstimateRightPanelPage();

export class DeleteEstimateWBSesUtil {
  public async deleteAllExistingEstimateWBSes() {
    await estimateWbsCreationPage.estimateWBSNameList.count().then(async estimateWBSList => {
      if (estimateWBSList > 0) {
        for (let i = 0; i < estimateWBSList; i++) {
          await estimateWbsCreationPage.deleteExistingEstimateWBS(i);
          await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
        }
      }
    });
  }
}
