import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { browserIsElementVisible } from "../../common/utils/browser-wait-helper.util";
import { browser } from "protractor";

describe('Spec03 - Secondary navigation on estimates page', () => {
    const takeoffPage = new TakeoffPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.get(browser.baseUrl);
        done();
    })

    it('Test01 should not display drop down chevron on the estimates page', async () => {
        expect(await takeoffPage.isMenuButtonDisplayed()).toBeFalsy();
    });

    it('Test02 should not display the secondary navigation row', async () => {
        expect(await browserIsElementVisible(secondaryNavigationPage.secondaryNavRow)).toBeFalsy();
    })

    it('Test03 should not display drawings link on the estimates page', async () => {        
        expect(await browserIsElementVisible(secondaryNavigationPage.drawingsLink)).toBeFalsy();
    });

    it('Test04 should not display systems link on the estimates page', async () => {
        expect(await browserIsElementVisible(secondaryNavigationPage.systemsLink)).toBeFalsy();
    });

    it('Test05 should not display ticksheet link on the estimates page', async () => {
        expect(await browserIsElementVisible(secondaryNavigationPage.ticksheetLink)).toBeFalsy();
    });

    it('Test06 should not display takeoff link on the estimates page', async () => {
        expect(await browserIsElementVisible(secondaryNavigationPage.takeoffLink)).toBeFalsy();
    });
});