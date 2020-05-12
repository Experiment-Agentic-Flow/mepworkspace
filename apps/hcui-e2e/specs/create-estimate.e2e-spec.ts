import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { EstimateHelper } from '../specHelperFiles/Estimate.helper';
import { HeaderPage } from '../../../common_e2e_files/pages/ui-common/header.page';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Create estimate', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const estimateHelper = new EstimateHelper();
    const retryHelper = new RetryHelper();
    const headerPage =  new HeaderPage();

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

    it('Test01 should create estimate',
        async () => {

            // need the captial E EstimateHelper to use the static variable estimateName
            let estimateNameUsedInTest = await EstimateHelper.estimateName;

            await estimateHelper.findUserName();
            
            await expect(await headerPage.getEstimateName()).toBe(estimateNameUsedInTest);
             
    });

    let myReporter = {          
        specDone: function(result) {
                
            if (result.status === 'failed') {

                let application = 'hcui-e2e';

                let folder = 'specs';

                let specName = 'create-estimate.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});