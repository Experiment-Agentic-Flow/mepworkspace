import { browser, by, element, $, $$ } from 'protractor';
import { LogInPage } from '../pages/login.page';
import { HoneycombUIPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.utils';
import { protractor } from 'protractor/built/ptor';
var path = require('path');

describe('Upload Files Tests', ()=>{

    beforeEach(()=>{
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPage();
    });

    it('should ensure that upload file window pops up when the button clicked',()=>{
        let drawingsPage = new DrawingsPage();
        drawingsPage.clickBrowseFiles();
        var EC = protractor.ExpectedConditions;
        expect(EC.alertIsPresent());
    });

    it('should upload a single file', ()=>{
        let drawingsPage = new DrawingsPage();
        var fileToUpload = '../../../../testData/PDF Drawings/E1.1 - Trimble WCO.pdf';
        var absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);
        drawingsPage.clickBrowseFiles();
    });

    it('should upload multiple files', ()=>{
        let drawingsPage = new DrawingsPage();
        var fileToUpload1 = '../../../../testData/PDF Drawings/E1.1 - Trimble WCO.pdf';
        var absolutePath1 = path.resolve(__dirname, fileToUpload1);
        var fileToUpload2 = '../../../../testData/PDF Drawings/E1.1-rev1 - Trimble WCO.pdf';
        var absolutePath2 = path.resolve(__dirname, fileToUpload2);
        element(by.css('input[type="file"]')).sendKeys(absolutePath1 + "\n" + absolutePath2);
        drawingsPage.clickBrowseFiles();
    })

})