import { browser, by, element, $, $$ } from 'protractor';
import { LogInPage } from '../pages/login.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.utils';
import { protractor } from 'protractor/built/ptor';
const path = require('path');

describe('Upload Files Tests', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'
    beforeEach(()=>{
        const navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPage();
    });

    it('should ensure that upload file window pops up when the button clicked',()=>{
        const drawingsPage = new DrawingsPage();
        drawingsPage.clickBrowseFiles();
        const condtions = protractor.ExpectedConditions;
        
        expect(condtions.alertIsPresent());
    });

    it('should upload a single file', ()=>{
        const drawingsPage = new DrawingsPage();
        const fileToUpload = pathToDrawings + 'E1.1 - Trimble WCO.pdf';
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);
        
        drawingsPage.clickBrowseFiles();
    });

    it('should upload multiple files', ()=>{
        const drawingsPage = new DrawingsPage();
        const fileToUpload1 = pathToDrawings + 'E1.1 - Trimble WCO.pdf';
        const absolutePath1 = path.resolve(__dirname, fileToUpload1);
        
        const fileToUpload2 = pathToDrawings + 'E1.1-rev1 - Trimble WCO.pdf';
        const absolutePath2 = path.resolve(__dirname, fileToUpload2);
        element(by.css('input[type="file"]')).sendKeys(absolutePath1 + "\n" + absolutePath2);
        
        drawingsPage.clickBrowseFiles();
    })
})