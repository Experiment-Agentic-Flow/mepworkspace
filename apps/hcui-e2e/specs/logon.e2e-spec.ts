import { browser } from 'protractor/built';
import { LogonHelper } from '../specHelperFiles/logon.helper';
import { LogonPage } from '../../../common_e2e_files/pages/authenticate/logon.page';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

// get the data from the json file
let json = require('../../../common_e2e_files/test-data/logonTestData.json');

describe('HoneycombUI Logon Page', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToLogonPage();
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
        await _hcui_navigationHelperUtil.navigateToLogout();
    });

    it('Test01 should logon to Honeycomb web site',
        async () => {                      
            await new LogonHelper().logon(json.HCUI_validLogon.HCUI_emailAddress, json.HCUI_validLogon.HCUI_password);
            expect(await browser.getTitle()).toBe(json.HCUI_validLogon.HCUI_expectedResult);             
    });

    let myReporter = {          
        specDone: function(result) {    
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('logon.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };    
    jasmine.getEnv().addReporter(myReporter);
});