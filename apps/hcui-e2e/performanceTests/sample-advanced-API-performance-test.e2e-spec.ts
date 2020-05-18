import { browser } from 'protractor/built';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { PerformanceMetricsUtil } from '../../../common_e2e_files/utils/performance/performance-metrics.util';
import { MEPAuthenticationsAPIUtil } from '../../../common_e2e_files/utils/performance/MEPAuthenticationsAPI.util';
import { MEPEstimatesAPIUtil } from '../../../common_e2e_files/utils/performance/MEPEstimatesAPI.util';
import { MEPLicensingAPIUtil } from '../../../common_e2e_files/utils/performance/MEPLicensingAPI.util';


// milliseconds
const maxTimeForTestStepToExecute = 5000;
const application = 'hcui-e2e';

let test01_elapsedTimeName1;
let test02_elapsedTimeName2;
let test03_elapsedTimeName3;
let test04_elapsedTimeName4;
let test05_elapsedTimeName5;
let test06_elapsedTimeName6;

let statusCode1;
let statusCode2;
let statusCode3;
let statusCode4;
let statusCode5;
let statusCode6;

let uuid;

let expectedStatusCode200 = 200;
let expectedStatusCode204 = 204;

let E2E_API_URL = 'https://stg-services.trimbleplatform.ninja';

describe('Sample advanced API performance test', () => {

    const retryHelper = new RetryHelper();
    const mEPAuthenticationsAPIUtil = new MEPAuthenticationsAPIUtil();
    const performanceMetricsUtil = new PerformanceMetricsUtil();
    const mEPEstimatesAPIUtil = new MEPEstimatesAPIUtil();
    const mEPLicensingAPIUtil = new MEPLicensingAPIUtil();

    beforeAll(async () => {
        
        // 1st API call
        //let username1 = 'richo_hcui@mailinator.com';
        //let password1 = 'Trimble*1';

        // get the data from the json file
        let json = await require('../../../common_e2e_files/test-data/logonTestData.json');
            
        // read the data from json file
        let username1 = await json.HCUI_validLogon.HCUI_emailAddress;
        let password1 = await json.HCUI_validLogon.HCUI_password;

        let url1 = E2E_API_URL + '/authentications/Authentication';

        // get the time the test step started
        let test01_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();

        // POST /authentications/Authentication
        let serverResponse1 = await mEPAuthenticationsAPIUtil.postAuthenticationsAuthentication(url1, username1, password1);

        // get the time the test step ended
        let test01_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();          
            
        // get the elapsed time the test step took to run
        // it logs the results in a tab delimited text file
        test01_elapsedTimeName1 = await performanceMetricsUtil.computeElapsedTimeAndLog(application, 'test01_elapsedTimeName1', test01_startTimeMillSeconds, test01_endTimeMillSeconds);

        let result1 = await JSON.parse(JSON.stringify(serverResponse1));

        statusCode1 = result1.statusCode;
        
        uuid = result1.body.uuid;
        let accessToken = result1.body.accessToken;


        // 2nd API call
        
        let sku2 = 'SUB-TRUEST-12M';
        let trialSku2 = 'SOF-TRUEST-TRIAL'
        let url2 = E2E_API_URL + '/licenses/v2/customer/activations?sku=' + sku2 + '&trialSku=' + trialSku2;

        // get the time the test step started
        let test02_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();

        // GET /licenses/v2/customer/activations?sku=SUB-TRUEST-12M&trialSku=SOF-TRUEST-TRIAL
        let serverResponse2 = await mEPLicensingAPIUtil.getLicensesV2Customeractivations(url2, accessToken);

        // get the time the test step ended
        let test02_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();          
            
        // get the elapsed time the test step took to run
        // it logs the results in a tab delimited text file
        test02_elapsedTimeName2 = await performanceMetricsUtil.computeElapsedTimeAndLog(application, 'test02_elapsedTimeName2', test02_startTimeMillSeconds, test02_endTimeMillSeconds);

        let result2 = await JSON.parse(JSON.stringify(serverResponse2));

        statusCode2 = result2.statusCode;


        // 3rd API call
        // not sure how to get this from API's
        let customerId3 = '1559674923450579';

        // not sure how to get this from API's
        let sku3 = 'SUB-TRUEST-12M';

        let url3 = E2E_API_URL + '/authentications/v2/Authentication/customer/' + customerId3 + '?sku=' + sku3;

        // get the time the test step started
        let test03_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();

        // call POST /authentications/v2/Authentication/customer/1559674923450579?sku=SUB-TRUEST-12M
        let serverResponse3 = await mEPAuthenticationsAPIUtil.postAuthenticationsAuthenticationCustomerCustomerIdV2(url3, accessToken);

        // get the time the test step ended
        let test03_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();          
            
        // get the elapsed time the test step took to run
        // it logs the results in a tab delimited text file
        test03_elapsedTimeName3 = await performanceMetricsUtil.computeElapsedTimeAndLog(application, 'test03_elapsedTimeName3', test03_startTimeMillSeconds, test03_endTimeMillSeconds);

        let result3 = await JSON.parse(JSON.stringify(serverResponse3));

        statusCode3 = result3.statusCode;


        // 4th API call
        let sku4 = 'SUB-TRUEST-12M';
        let url4 = E2E_API_URL + '/licenses/v2/license/' + sku4;

        // get the time the test step started
        let test04_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();

        // POST /licenses/v2/license/SUB-TRUEST-12M
        let serverResponse4 = await mEPLicensingAPIUtil.postLicensesV2LicenseSku(url4, accessToken);

        // get the time the test step ended
        let test04_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();          
            
        // get the elapsed time the test step took to run
        // it logs the results in a tab delimited text file
        test04_elapsedTimeName4 = await performanceMetricsUtil.computeElapsedTimeAndLog(application, 'test04_elapsedTimeName4', test04_startTimeMillSeconds, test04_endTimeMillSeconds);

        let result4 = await JSON.parse(JSON.stringify(serverResponse4));

        statusCode4 = result4.statusCode;


        // 5th API call
        let url5 = E2E_API_URL + '/estimates/System/setupTenantSystems';

        // get the time the test step started
        let test05_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();

        // GET /estimates/System/setupTenantSystems
        let serverResponse5 = await mEPEstimatesAPIUtil.getEstimatesSystemSetupTenantSystems(url5, accessToken);

        // get the time the test step ended
        let test05_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();          
            
        // get the elapsed time the test step took to run
        // it logs the results in a tab delimited text file
        test05_elapsedTimeName5 = await performanceMetricsUtil.computeElapsedTimeAndLog(application, 'test05_elapsedTimeName5', test05_startTimeMillSeconds, test05_endTimeMillSeconds);

        let result5 = await JSON.parse(JSON.stringify(serverResponse5));

        statusCode5 = result5.statusCode;


        // 6th API call

        let todaysDateTime = new Date();
        let jobNameUsedForTests = 'Automation API Estimate';
        let estimateName = jobNameUsedForTests + ': ' + todaysDateTime.toLocaleString();
        
        let url6 = E2E_API_URL + '/estimates/estimate';

        let physicalDrawings = [];
        let mcaaLaborChosen = false;        
        let name6 = estimateName;
        let estimatorName = 'R Olson';
        let laborUnits = 'Trimble Labor';
        let estimateid = estimateName;        
        let measurementSystem = 'US customary units (feet, inches)';
        let dueDate = null;
        let currency = 'USD';

        // get the time the test step started
        let test06_startTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();

        // POST /estimates/Estimate
        let serverResponse6 = await mEPEstimatesAPIUtil.postEstimatesEstimate(url6, accessToken, physicalDrawings, mcaaLaborChosen, name6, estimatorName, laborUnits, estimateid, measurementSystem, dueDate, currency);

        // get the time the test step ended
        let test06_endTimeMillSeconds = await performanceMetricsUtil.getTimeHelper();          
            
        // get the elapsed time the test step took to run
        // it logs the results in a tab delimited text file
        test06_elapsedTimeName6 = await performanceMetricsUtil.computeElapsedTimeAndLog(application, 'test06_elapsedTimeName6', test06_startTimeMillSeconds, test06_endTimeMillSeconds);

        let result6 = await JSON.parse(JSON.stringify(serverResponse6));
        
        statusCode6 = result6.statusCode;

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
    
    it('Test01 should verify status code for 1st API call',
        async () => {
            
            // check to see if status code matches the correct one
            await expect(statusCode1).toBe(expectedStatusCode200);
                        
    });

    it('Test02 should verify elapsed time for 1st API call',
        async () => {
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test01_elapsedTimeName1).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });

    it('Test03 should verify status code for 2nd API call',
        async () => {
            
            // check to see if status code matches the correct one
            await expect(statusCode2).toBe(expectedStatusCode200);
                        
    });

    it('Test04 should verify elapsed time for 2nd API call',
        async () => {
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test02_elapsedTimeName2).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });

    it('Test05 should verify status code for 3rd API call',
        async () => {
            
            // check to see if status code matches the correct one
            await expect(statusCode3).toBe(expectedStatusCode200);
                        
    });

    it('Test06 should verify elapsed time for 3rd API call',
        async () => {
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test03_elapsedTimeName3).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });

    it('Test07 should verify status code for 4th API call',
        async () => {
            
            // check to see if status code matches the correct one
            await expect(statusCode4).toBe(expectedStatusCode204);
                        
    });

    it('Test08 should verify elapsed time for 4th API call',
        async () => {
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test04_elapsedTimeName4).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });

    it('Test09 should verify status code for 5th API call',
        async () => {
            
            // check to see if status code matches the correct one
            await expect(statusCode5).toBe(expectedStatusCode200);
                        
    });

    it('Test10 should verify elapsed time for 5th API call',
        async () => {
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test05_elapsedTimeName5).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });

    it('Test11 should verify status code for 6th API call',
        async () => {
            
            // check to see if status code matches the correct one
            await expect(statusCode6).toBe(expectedStatusCode200);
                        
    });

    it('Test12 should verify elapsed time for 6th API call',
        async () => {
            
            // check to make sure the test step runs in the expected time - milliseconds
            await expect(await test06_elapsedTimeName6).toBeLessThanOrEqual(maxTimeForTestStepToExecute);
                        
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {

                let application = 'hcui-e2e';
                let folder = 'performanceTests';

                let specName = 'sample-advanced-API-performance-test.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});