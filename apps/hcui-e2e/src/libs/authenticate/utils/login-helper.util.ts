import { browser } from 'protractor';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { LoginPage } from '../pages/login.page';

export function loginIfUserIsNotAlreadyLoggedIn() : any {
    const honeycombIndexPage = new HoneycombIndexPage();

    honeycombIndexPage.userAvatar.isDisplayed().then((resuklt) => {}, 
    () => {
        browser.driver.manage().window().maximize();
        browser.driver.get(browser.params.url);
        const loginPage = new LoginPage();
        loginPage.login('trimbleQA@gmail.com', 'Golden81!');
    })
}





