import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Delete all automation estimates', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const estimateHelper = new EstimateHelper();
    const retryHelper = new RetryHelper();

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

    xit('Test01 should delete all automation estimates',
        async () => {

            await estimateHelper.deleteAllAuotmationEstimates();
            
            expect(await this.filterEstimateAndReturnCount('Automation Estimate')).toBe(0);
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                let application = 'hcui-e2e';

                let folder = 'specs';

                let specName = 'delete-all-auotmation-estimates.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});