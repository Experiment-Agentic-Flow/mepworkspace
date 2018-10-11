import { browser, by, element, $, $$ } from 'protractor';
import { LogInPage } from '../../pages/logIn.page';
import { HoneycombUIPage } from '../../pages/honeycomb-index.page';
import { DrawingsPage } from '../../pages/drawings.page';
import { NavigationHelperUtil } from '../../utils/navigation-helper.utils';

describe('LogOn to HoneycombUI and click on "Drawing" link', ()=>{

    beforeEach(()=>{
        let navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPage();
        browser.driver.sleep(5000);
    });


    it('ensures that "Drawing" link works',()=>{
        let drawingsPage = new DrawingsPage();
        expect(drawingsPage.getDrawingPageUrl()).toBe('http://localhost:4200/drawings');
    });

})