import { browser, by, element, $, $$ } from 'protractor';
<<<<<<< HEAD
import { LoginPage } from '../pages/login.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
=======
import { LogInPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.utils';
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c

describe('LogOn to HoneycombUI and click on "Drawing" link', ()=>{

    beforeEach(()=>{
        const navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPage();
    });

    it('should ensure that "Drawing" link works',()=>{
        const drawingsPage = new DrawingsPage();
        expect(drawingsPage.getDrawingPageUrl()).toBe('http://localhost:4200/drawings');
    });

    it('should ensure that correct page is displayed', ()=> {
        const drawingsPage = new DrawingsPage();
        expect((drawingsPage.pageHeader).isDisplayed());
    })
})