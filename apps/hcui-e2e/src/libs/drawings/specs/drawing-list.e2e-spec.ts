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

describe('Drawing List UI tests', () => {

    beforeAll(() => {
        const navigationHelperUtil = new NavigationHelperUtil();
        navigationHelperUtil.navigateToDrawingsPage();
    });

    it('should ensure that drawings list displays a grid with the correct number of columns and heading', () => {
        const drawingsPage = new DrawingsPage();
        const columns = drawingsPage.columns;
        expect(columns.count()).toEqual(6);
        expect(columns.get(0).getText()).toMatch('Preview');
        expect(columns.get(1).getText()).toMatch('Name');
        expect(columns.get(2).getText()).toMatch('Type');
        expect(columns.get(3).getText()).toMatch('Scale');
        expect(columns.get(4).getText()).toMatch('Uploaded Date');
        expect(columns.get(5).getText()).toMatch('');
    });
})