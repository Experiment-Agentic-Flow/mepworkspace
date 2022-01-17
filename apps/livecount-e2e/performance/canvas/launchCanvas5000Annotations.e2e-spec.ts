import { browser, by, element } from 'protractor/built';
import { SelectJobHelper } from '../../helpers/estimate/selectJob.helper';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';
import { PerformanceHelper } from '../../helpers/performanceHelper/performance.helper';
import { PerformanceMetricsUtil } from '../../utils/performanceMetrics.util';

describe('Open Existing Drawing with 5000 annotations and measure performance', () => {
  const _performanceMetricsUtil = new PerformanceMetricsUtil();


  beforeAll(async () => {
    await new SelectJobHelper().LoginSelectExistingJobByName(
      'lcqaperformancetest@mailinator.com',
      'P@ssw0rd',
      '5000 Annotations'
    );
    await browser.sleep(5000);
    await new LeftHandMenuPage().ClickTakeoffLink();
  });

  it('Open Existing Drawing with 5000 annotations and measure performance', async () => {

    const maxTimeForTestStepToExecute = 40000; //40 seconds

    // get the time the test step started
    let startTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    await new PerformanceHelper().ClickAtLocationUntilAnnotationSelected(367, 50)

    // get the time the test step ended
    let endTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // get the elapsed time the test step took to run
    // it logs the results in a tab delimited text file
    let elapsedTime = await _performanceMetricsUtil.computeElapsedTimeAndLog(
      'elapsedTime5000AnnotationDrawing',
      startTimeMillSeconds,
      endTimeMillSeconds
    );

    // check to make sure the test step runs in the expected time - milliseconds
    await expect(await elapsedTime).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
  });
});


