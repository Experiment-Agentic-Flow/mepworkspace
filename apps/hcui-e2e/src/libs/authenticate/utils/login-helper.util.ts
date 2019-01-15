import { browser } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { LoginPage } from '../pages/login.page';

export function loginIfUserIsNotAlreadyLoggedIn() : any {
    const honeycombIndexPage = new HoneycombIndexPage();

    honeycombIndexPage.userAvatar.isDisplayed().then(() => {}, 
    () => {
        browser.driver.manage().window().maximize();
        browser.driver.get(browser.baseUrl);
        const loginPage = new LoginPage();
        loginPage.login(browser.params.login.username, browser.params.login.password);
    })
}





