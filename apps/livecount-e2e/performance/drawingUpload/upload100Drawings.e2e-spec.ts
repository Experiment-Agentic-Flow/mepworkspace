import { browser } from 'protractor/built';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { PerformanceHelper } from '../../helpers/performanceHelper/performance.helper'; 
import { PerformanceMetricsUtil } from '../../utils/performanceMetrics.util';

describe('Upload 100 page PDF and verify time to populate drawing list', () => {
  const _estimate = new Estimate();
  const _estimateHelper = new EstimatesHelper();
  const _headerPage = new HeaderPage();
  const _performanceMetricsUtil = new PerformanceMetricsUtil();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    };
    await _estimateHelper.DeleteAllEstimates();
    await _estimateHelper.CreateFirstEstimate(_estimate);
  });

  afterAll(async () => {
    await _estimateHelper.DeleteAllEstimates();
  });

  it('Should verify time to upload 100 page drawing', async () => {
    // milliseconds
    const maxTimeForTestStepToExecute = 60000; //60 seconds

    // get the time the test step started
    let startTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // 100 Page Drawing file size is 54.9MB
    await new PerformanceHelper().drawingUploadPerformanceTest('100PageDrawing.pdf');   

    // get the time the test step ended
    let endTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();            

    // get the elapsed time the test step took to run
    // it logs the results in a tab delimited text file
    let elapsedTime = await _performanceMetricsUtil.computeElapsedTimeAndLog('elapsedTime100PageDrawing', startTimeMillSeconds, endTimeMillSeconds);
    
    // check to make sure the test step runs in the expected time - milliseconds
    await expect(await elapsedTime).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
  });
});
