import { browser } from 'protractor/built';
import { UploadDrawingsHelper } from '../specHelperFiles/uploadDrawings.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Upload single file verify drawing name', () => {

    const hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();
    const uploadDrawingsHelper = new UploadDrawingsHelper();
    const retryHelper = new RetryHelper();

    beforeAll(async () => {

        await hcui_navigationHelperUtil.navigateToCreateEstimate();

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

    it('Test01 should upload single file and verify drawing name',
        async () => {
            
            // upload single file            
            await uploadDrawingsHelper.uploadSingleFileDrawingName();

            expect(await uploadDrawingsHelper.verifyUploadSingleFileDrawingName()).toBe('AutoCountDrawingPDF');
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                let application = 'hcui-e2e';

                let folder = 'specs';

                let specName = 'upload-single-drawing.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName, application, folder);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});