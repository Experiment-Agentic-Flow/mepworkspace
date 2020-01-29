import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { PerformanceMetricsUtil } from '../../../common_e2e_files/utils/performance/performance-metrics.util';




describe('Sample performance test', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const estimateHelper = new EstimateHelper();
    const retryHelper = new RetryHelper();
    const performanceMetricsUtil = new PerformanceMetricsUtil();

    beforeAll(async () => {

        await hcui_navigationHelperUtil.navigateToAllEstimatesPage();

    });
     
    afterEach(async () => {

        await browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(async () => {

        //await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should create sample performace test',
        async () => {      
            
            // milliseconds
            const maxTimeForTestStepToExecute = 27000;
            const app = 'hcui-e2e';

            // get the time the test step started
            let test01_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();
            
            // test step you want to know how long it takes to run
            await estimateHelper.createEstimate();

            // get the time the test step ended
            let test01_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();            
            
            // get the elapsed time the test step took to run
            // it logs the results in a tab delimited text file
            let test01_elapsedTimeName1 = await performanceMetricsUtil.computeElapsedTimeAndLog(app, 'test01_elapsedTimeName1', test01_startTimeMillSeconds, test01_endTimeMillSeconds);
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test01_elapsedTimeName1).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {

                let application = 'hcui-e2e';
                let folder = 'performanceTests';

                let specName = 'sample-protractor-performance-test.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});