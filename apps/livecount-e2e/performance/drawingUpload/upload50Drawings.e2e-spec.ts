import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { PerformanceHelper } from '../../helpers/performanceHelper/performance.helper'; 
import { PerformanceMetricsUtil } from '../../utils/performanceMetrics.util';

describe('Upload 50 page PDF and verify time to populate drawing list', () => {
  const _performanceMetricsUtil = new PerformanceMetricsUtil();

  beforeAll(async () => {
    await new CreateJobHelper().LoginCreateNewLiveCountJob();
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  it('Should verify time to upload 50 page drawing', async () => {
    const maxTimeForTestStepToExecute = 40000; //40 seconds

    // get the time the test step started
    let startTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();

    // 50 Page Drawing file size is 27.4MB
    await new PerformanceHelper().drawingUploadPerformanceTest('50PageDrawing.pdf', 50); 

    // get the time the test step ended
    let endTimeMillSeconds = await _performanceMetricsUtil.getTimeHelper();            

    // get the elapsed time the test step took to run
    // it logs the results in a tab delimited text file
    let elapsedTime = await _performanceMetricsUtil.computeElapsedTimeAndLog('elapsedTime50PageDrawing', startTimeMillSeconds, endTimeMillSeconds);
    
    // check to make sure the test step runs in the expected time - milliseconds
    await expect(await elapsedTime).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
  });
});
