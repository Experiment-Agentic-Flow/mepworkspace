import { browser } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { LoginPage } from '../pages/login.page';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

export async function loginIfUserIsNotAlreadyLoggedIn() {
    const honeycombIndexPage = new HoneycombIndexPage();

    try {
        await honeycombIndexPage.userSettings.isDisplayed();
    }
    catch {
        await browser.driver.manage().window().maximize();
        await browser.driver.get(browser.baseUrl);
        const loginPage = new LoginPage();
        await loginPage.login(browser.params.login.username, browser.params.login.password);
        await browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 120000);
    }
}






