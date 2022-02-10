import { browser, by, element } from 'protractor/built';
import { SelectJobHelper } from '../../helpers/estimate/selectJob.helper';
import { LeftHandMenuPage } from '../../../hcui-e2e/page-models/common/left-hand-menu.page';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { PerformanceMetricsUtil } from '../../utils/performanceMetrics.util';

describe('Close Existing Primary Auto Count Search with 2500 results and measure performance', () => {
  const _performanceMetricsUtil = new PerformanceMetricsUtil();
  const _autoCountPage = new AutoCountPage();

  beforeAll(async () => {
    await new SelectJobHelper().LoginSelectExistingJobByName(
      'lcqaperformancetest@mailinator.com',
      'P@ssw0rd',
      '3 Primary AC 2500 Results'
    );
    await browser.sleep(5000);
    await new LeftHandMenuPage().ClickTakeoffLink();
    await new CanvasAnnotationToolbarPage().ClickAnnotationIconDrawToolbar('autoCount');
    await browser.sleep(5000);
    await _autoCountPage.ClickFirstPrimarySearchResultName();
    await _autoCountPage.IsClickablePrimaryAutoCountDrawResultsButton()
  });

  it('Close Existing Primary Auto Count Search with 2500 results and measure performance', async () => {

    const maxTimeForTestStepToExecute = 40000; //40 seconds

    // get the time the test step started
    let startTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    await _autoCountPage.ClickPrimarySearchResultsCloseButton();
    await _autoCountPage.InvisibilityOfAutoCountSearchResultsModal();

    // get the time the test step ended
    let endTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // get the elapsed time the test step took to run
    // it logs the results in a tab delimited text file
    let elapsedTime = await _performanceMetricsUtil.computeElapsedTimeAndLog(
      'elapsedTimeToCloseAutoCount2500Results',
      startTimeMillSeconds,
      endTimeMillSeconds
    );

    // check to make sure the test step runs in the expected time - milliseconds
    await expect(await elapsedTime).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
  });
});


