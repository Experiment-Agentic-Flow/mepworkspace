import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { browserIsVisible } from "../../common/utils/browser-wait-helper.util";
import { browser } from "protractor";

describe('Secondary navigation on estimates page', () => {
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        done();
    })

    afterAll(() => {
        
    });

    it('Test 1 - should not display the secondary navigation row', () => {
        expect(browserIsVisible(secondaryNavigationPage.secondaryNavRow)).toBeFalsy();
    })

    it('Test 2 - should not display drawings link on the estimates page', () => {        
        expect(browserIsVisible(secondaryNavigationPage.drawingsLink)).toBeFalsy();
    });

    it('Test 3 - should not display systems link on the estimates page', () => {
        expect(browserIsVisible(secondaryNavigationPage.systemsLink)).toBeFalsy();
    });

    it('Test 4 - should not display ticksheet link on the estimates page', () => {
        expect(browserIsVisible(secondaryNavigationPage.ticksheetLink)).toBeFalsy();
    });

    it('Test 5 - should not display takeoff link on the estimates page', () => {
        expect(browserIsVisible(secondaryNavigationPage.takeoffLink)).toBeFalsy();
    });

    it('Test 6 - should not display drop down chevron on the estimates page', () => {
        expect(browserIsVisible(takeoffPage.menuButton)).toBeFalsy();
    });  
});