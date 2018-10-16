import { browser, by, element, $, $$ } from 'protractor';
import { LogInPage } from '../pages/logIn.page';
import { HoneycombUIPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.utils';
import data_grid from 'devextreme/ui/data_grid';

describe('Data grid UI tests', ()=>{
    
    beforeAll(()=>{        
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPage();
    });

   /*afterAll(()=>{
        browser.driver.close();
    });*/

    it('should ensure that data grid is displayed with correct number of columns and headings',()=>{
        let drawingsPage = new DrawingsPage();
        var columns = drawingsPage.columns;
        expect(columns.count()).toEqual(6);
        expect(columns.get(0).getText()).toMatch('Preview');
        expect(columns.get(1).getText()).toMatch('Name');
        expect(columns.get(2).getText()).toMatch('Type');
        expect(columns.get(3).getText()).toMatch('Scale');
        expect(columns.get(4).getText()).toMatch('Uploaded Date');
        expect(columns.get(5).getText()).toMatch('');
    });
})