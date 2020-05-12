import { browser } from 'protractor/built';
import { HCUI_NavigationHelperUtil } from '../../../common_e2e_files/utils/HCUI_navigationHelper.util';
import { RetryHelper } from '../../../common_e2e_files/utils/retryHelper.util';
import { UploadDrawingsHelper } from '../specHelperFiles/uploadDrawings.helper';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';

export var _hcui_navigationHelperUtil: HCUI_NavigationHelperUtil = new HCUI_NavigationHelperUtil();

describe('Upload single file verify drawing name', () => {

    beforeAll(async () => {
        await _hcui_navigationHelperUtil.navigateToCreateEstimate();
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

    it('Test01 should upload single file and verify drawing name',
        async () => {      
            await new UploadDrawingsHelper().uploadSingleFileDrawingName();
            expect(await new UploadDrawingsPage().getDrawingName(0)).toBe('AutoCountDrawingPDF');             
    });

    let myReporter = {          
        specDone: function(result) {    
            if (result.status === 'failed') {
                new RetryHelper().retryHelperAddFailedSpecFile('upload-single-drawing.e2e-spec.ts', 'hcui-e2e', 'specs');
            };
        },
    };    
    jasmine.getEnv().addReporter(myReporter);
});