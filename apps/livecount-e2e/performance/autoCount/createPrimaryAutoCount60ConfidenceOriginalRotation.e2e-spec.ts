import { browser } from 'protractor/built';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { AutoCountHelper } from '../../helpers/autoCount/autoCount.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { PerformanceMetricsUtil } from '../../utils/performanceMetrics.util';
import * as CoordinatesResources from '../../resources/autoCount/autoCountCoordinates.resources.json';

describe('Run Primary Auto Count with original rotation and 60 percent confidence and measure performance', () => {
  const _autoCountHelper = new AutoCountHelper();
  const _autoCountPage = new AutoCountPage();
  const _performanceMetricsUtil = new PerformanceMetricsUtil();
  
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.A1XStart325, CoordinatesResources.A1XEnd360];
  const yArray = [CoordinatesResources.A1YStart290, CoordinatesResources.A1YEnd350];

  beforeAll(async () => {
    const primarySearchName = 'A1 Original 60%';

    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize'); 
    await browser.sleep(500);
    await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        195,
        'Original Rotation'
      );
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  
  it('Run Primary Auto Count with original rotation and 60 percent confidence and measure performance', async () => {

    const maxTimeForTestStepToExecute = 600000; //600 seconds

    // get the time the test step started
    let startTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    await _autoCountPage.WaitForReturnedAutoCountSearchResult(0);

    // get the time the test step ended
    let endTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // get the elapsed time the test step took to run
    // it logs the results in a tab delimited text file
    let elapsedTime = await _performanceMetricsUtil.computeElapsedTimeAndLog(
      'createPrimaryAC60%Original',
      startTimeMillSeconds,
      endTimeMillSeconds
    );

    // check to make sure the test step runs in the expected time - milliseconds
    await expect(await elapsedTime).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
  });
});
