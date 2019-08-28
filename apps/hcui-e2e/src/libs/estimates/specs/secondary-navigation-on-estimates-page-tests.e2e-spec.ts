import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { browserIsElementVisible, browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { browser } from "protractor";
import { EstimatesPage } from "../pages/estimates.page";

describe('Secondary navigation on estimates page', () => {
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimatePage = new EstimatesPage();

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.get(browser.baseUrl);
        await estimatePage.hasPageLoaded();
        done();
    })

    it('Test 1 - should not display drop down chevron on the estimates page', async () => {
        
        expect(takeoffPage.menuButton.isDisplayed().then((result)=> { 
            return result; 
        },()=>false)).toBeFalsy();
    });

    it('Test 2 - should not display the secondary navigation row', async () => {
        expect(browserIsElementVisible(secondaryNavigationPage.secondaryNavRow)).toBeFalsy();
    })

    it('Test 3 - should not display drawings link on the estimates page', async () => {        
        expect(browserIsElementVisible(secondaryNavigationPage.drawingsLink)).toBeFalsy();
    });

    it('Test 4 - should not display systems link on the estimates page', async () => {
        expect(browserIsElementVisible(secondaryNavigationPage.systemsLink)).toBeFalsy();
    });

    it('Test 5 - should not display ticksheet link on the estimates page', async () => {
        expect(browserIsElementVisible(secondaryNavigationPage.ticksheetLink)).toBeFalsy();
    });

    it('Test 6 - should not display takeoff link on the estimates page', async () => {
        expect(browserIsElementVisible(secondaryNavigationPage.takeoffLink)).toBeFalsy();
    });
});