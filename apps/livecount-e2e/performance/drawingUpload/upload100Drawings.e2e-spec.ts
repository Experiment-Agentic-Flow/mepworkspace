import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { PerformanceHelper } from '../../helpers/performanceHelper/performance.helper'; 
import { PerformanceMetricsUtil } from '../../utils/performanceMetrics.util';

describe('Upload 100 page PDF and verify time to populate drawing list', () => {
  const _performanceMetricsUtil = new PerformanceMetricsUtil();

  beforeAll(async () => {
    await new CreateJobHelper().LoginCreateNewLiveCountJob();
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  it('Should verify time to upload 100 page drawing', async () => {
    // milliseconds
    const maxTimeForTestStepToExecute = 60000; //60 seconds

    // get the time the test step started
    let startTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // 100 Page Drawing file size is 54.9MB
    await new PerformanceHelper().drawingUploadPerformanceTest('100PageDrawing.pdf', 100);   

    // get the time the test step ended
    let endTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();            

    // get the elapsed time the test step took to run
    // it logs the results in a tab delimited text file
    let elapsedTime = await _performanceMetricsUtil.computeElapsedTimeAndLog('elapsedTime100PageDrawing', startTimeMillSeconds, endTimeMillSeconds);
    
    // check to make sure the test step runs in the expected time - milliseconds
    await expect(await elapsedTime).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
  });
});
