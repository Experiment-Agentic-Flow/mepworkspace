import { browser } from 'protractor/built';
import { UploadDrawingsHelper } from '../specHelperFiles/uploadDrawings.helper';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';




describe('Upload single file verify drawing name', () => {

    beforeAll(() => {

        let hcui_navigationHelperUtil = new HCUI_NavigationHelperUtil();

        hcui_navigationHelperUtil.navigateToCreateYourFirstEstimate();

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

    it('Test01 should upload single file and verify drawing name',
        () => {
            
            // Create instance of UploadDrawingsHelper page object
            let uploadDrawingsHelper = new UploadDrawingsHelper();
            
            // upload single file            
            uploadDrawingsHelper.uploadSingleFileDrawingName();

            expect(uploadDrawingsHelper.verifyUploadSingleFileDrawingName()).toBe('AutoCountDrawingPDF Page 1');
             
    });

    let myReporter = {          
        specDone: function(result) {
    
            if (result.status === 'failed') {

                let retryHelper = new RetryHelper();
                let specName = 'upload-single-drawing.e2e-spec.ts';

                retryHelper.retryHelperAddFailedSpecFile(specName);
            };
        },
    };
    
    jasmine.getEnv().addReporter(myReporter);

});