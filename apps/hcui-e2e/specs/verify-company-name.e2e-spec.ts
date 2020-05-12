import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';




describe('Verify Company Name', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const estimateHelper = new EstimateHelper();
    const retryHelper = new RetryHelper();
    const headerPage = new HeaderPage();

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

        await hcui_navigationHelperUtil.navigateToLogout();

    });

    it('Test01 should verify company name',
        async () => {

            await estimateHelper.findCompanyName();
            
            expect(await headerPage.getCompanyName()).toBe('Trimble QA');
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                let application = 'hcui-e2e';

                let folder = 'specs';

                let specName = 'verify-company-name.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});