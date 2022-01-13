import { browser, by, element } from 'protractor/built';
import { SelectJobHelper } from '../../helpers/estimate/selectJob.helper';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';
import { PerformanceHelper } from '../../helpers/performanceHelper/performance.helper';
import { PerformanceMetricsUtil } from '../../utils/performanceMetrics.util';

describe('Open Existing Drawing with 500 drawing and measure performance', () => {
  const _performanceMetricsUtil = new PerformanceMetricsUtil();


  beforeAll(async () => {
    await new SelectJobHelper().LoginSelectExistingJobByName(
      'lcqaperformancetest@mailinator.com',
      'P@ssw0rd',
      '500 Annotations'
    );
    await browser.sleep(5000);
    await new LeftHandMenuPage().ClickTakeoffLink();
  });

  it('should verify Estimate Name is present in header', async () => {
    const xCoord = 150
    const yCoord = 150

    const maxTimeForTestStepToExecute = 40000; //40 seconds

    // get the time the test step started
    let startTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // 50 Page Drawing file size is 27.4MB
    await new PerformanceHelper().ClickAtLocationUntilAnnotationSelected(xCoord, yCoord)

    // get the time the test step ended
    let endTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // get the elapsed time the test step took to run
    // it logs the results in a tab delimited text file
    let elapsedTime = await _performanceMetricsUtil.computeElapsedTimeAndLog(
      'elapsedTime500AnnotationDrawing',
      startTimeMillSeconds,
      endTimeMillSeconds
    );

    // check to make sure the test step runs in the expected time - milliseconds
    await expect(await elapsedTime).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
  });
});


