import { browser } from 'protractor';
import { HoneycombIndexPage } from '../../common_e2e_files/pages/ui-common/honeycomb-index.page';
import { LoginPage } from '../../common_e2e_files/pages/authenticate/login.page';

/*
export async function loginIfUserIsNotAlreadyLoggedIn() {
    const honeycombIndexPage = new HoneycombIndexPage();

    try {
        await honeycombIndexPage.userAvatar.isDisplayed();
    }
    catch {
        await browser.driver.manage().window().maximize();
        await browser.driver.get(browser.baseUrl);
        const loginPage = new LoginPage();
        await loginPage.login(browser.params.login.username, browser.params.login.password);
    }
}
*/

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
    }
}





