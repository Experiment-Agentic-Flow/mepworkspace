import { browser } from 'protractor/built';
import { LogonHelper } from '../specHelperFiles/logon.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';

// get the data from the json file
let json = require('../../../common_e2e_files/test-data/logonTestData.json');

// read the data from json file
let usr = json.HCUI_validLogon.HCUI_emailAddress;
let pwd = json.HCUI_validLogon.HCUI_password;
let expectedValue = json.HCUI_validLogon.HCUI_expectedResult;




describe('HoneycombUI Logon Page', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToLogonPage();

    });
     
    afterEach(() => {

        browser.manage()
            .logs()
            .get('browser')
            .then(function (browserLog) {
                console.log('\n log: ' + require('util').inspect(browserLog));
        });
            
    });

    afterAll(() => {        

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should logon to Honeycomb web site',
        () => {
            
            // Create instance of LogonPage page object
            let logonHelper = new LogonHelper();
            
            // Logon as a valid user            
            logonHelper.logon(usr, pwd);

            // Validate that we are on the landing page after logon - returns the title of the page
            expect(logonHelper.verifyLogon()).toBe(expectedValue);
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                let retryHelper = new RetryHelper();
                let specName = 'logon.e2e-spec.ts';
                
                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});