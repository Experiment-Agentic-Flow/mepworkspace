import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/login.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.utils';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.utils'

import { protractor } from 'protractor/built/ptor';
const path = require('path');
var dateFormat = require('dateformat');
var originalTimeout = jasmine.DEFAULT_TIMEOUT_INTERVAL;

describe('Upload Files Tests', ()=>{
    const pathToDrawings = '../../../../test-data/pdf-drawings/'
    beforeEach(()=>{        
        jasmine.DEFAULT_TIMEOUT_INTERVAL = 2500000;
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPageFromViewEstimatesPage('Upload Multiple Files');
    });

    afterEach(() => {
        jasmine.DEFAULT_TIMEOUT_INTERVAL = originalTimeout;
        browser.sleep(30000);
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToEstimatePage();

        let createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Multiple Files');
    });

    it('should upload multiple files', ()=>{
        const drawingsPage = new DrawingsPage();
        const fileToUpload1 = pathToDrawings + 'E1.1 - Trimble WCO.pdf';
        const absolutePath1 = path.resolve(__dirname, fileToUpload1);        
        const fileToUpload2 = pathToDrawings + 'E1.1-rev1 - Trimble WCO.pdf';
        const absolutePath2 = path.resolve(__dirname, fileToUpload2);
        element(by.css('input[type="file"]')).sendKeys(absolutePath1 + "\n" + absolutePath2);

        browser.sleep(35000);  
        
        /*let columns = drawingsPage.columns;*/
        /*drawingsPage.rows.all(by.tagName("td")).then((cellValues)=>{
            expect(cellValues[0].getText()).toEqual('E1.1-rev1 - Trimble WCO.pdf');   
            expect(cellValues[1].getText()).toEqual('E1.1 - Trimble WCO.pdf');  
        });*/

        /*let visibleRows = drawingsPage.rows.count().then((rows_count)=>{
            for( var row =0; row < rows_count; row ++){
                if(drawingsPage.rows.get(row).isDisplayed()){
                    return drawingsPage.rows.get(row);
                }
            }
        });*/      
       
        //expect(drawingsPage.getVisibleRowsCount()).toEqual(2);
        let cellValues = drawingsPage.getCellValues().then((cellValues)=>{
            expect(cellValues).toEqual([
                {row: 0, column: 1, cellValue: 'E1.1 - Trimble WCO.pdf'},
                {row: 1, column: 1, cellValue: 'E1.1-rev1 - Trimble WCO.pdf'}
            ]);
        })
    })
})