import { browser } from 'protractor/built';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { PerformanceMetricsUtil } from '../../../common_e2e_files/utils/performance/performance-metrics.util';
import { MEPAuthenticationsAPIUtil } from '../../../common_e2e_files/utils/performance/MEPAuthenticationsAPI.util';

// milliseconds
const maxTimeForTestStepToExecute = 3000;
const application = 'hcui-e2e';

let test01_elapsedTimeName1;
let code;
let uuid;
let uuidActual = '8cc4c7fb-d867-4d87-976a-085ce6b7ad68';
let codeActual = 200;

describe('Sample basic API performance test', () => {

    const retryHelper = new RetryHelper();
    const mEPAuthenticationsAPIUtil = new MEPAuthenticationsAPIUtil();
    const performanceMetricsUtil = new PerformanceMetricsUtil();

    beforeAll(async () => {

        //let username = 'richo_hcui@mailinator.com';
        //let password = 'Trimble*1';
        let username = process.env.E2E_USER_NAME;        
        let password = process.env.E2E_USER_PWD;
        let E2E_API_URL = 'https://stg-services.trimbleplatform.ninja';

        let url = E2E_API_URL + '/authentications/Authentication';

        // get the time the test step started
        let test01_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();

        //await hcui_navigationHelperUtil.navigateToAllEstimatesPage();
        let serverResponse = await mEPAuthenticationsAPIUtil.postAuthenticationsAuthentication(url, username, password);

        // get the time the test step ended
        let test01_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();          
            
        // get the elapsed time the test step took to run
        // it logs the results in a tab delimited text file
        test01_elapsedTimeName1 = await performanceMetricsUtil.computeElapsedTimeAndLog(application, 'test01_elapsedTimeName1', test01_startTimeMillSeconds, test01_endTimeMillSeconds);

        let result = await JSON.parse(JSON.stringify(serverResponse));

        code = result.statusCode;
        
        uuid = result.body.uuid;
        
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
        
    });

    it('Test01 should verify status code',
        async () => {
            
            // check to see if status code matches the correct one
            await expect(code).toBe(codeActual);
                        
    });

    it('Test02 should verify uuid',
        async () => {
            
            // check to see if uuid matches the correct one            
            await expect(uuid).toBe(uuidActual);
                        
    });
    
    it('Test03 should verify elapsed time for API call',
        async () => {
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test01_elapsedTimeName1).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });    
    
    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {

                let application = 'hcui-e2e';
                let folder = 'performanceTests';

                let specName = 'sample-basic-API-performance-test.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});