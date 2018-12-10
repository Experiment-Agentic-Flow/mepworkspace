import { browser } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '.././pages/honeycomb-index.page';

export function logInIfUserIsNotAlreadyLoggedIn() : any {
    const honeycombIndexPage = new HoneycombIndexPage();
    honeycombIndexPage.userAvatar.isDisplayed().then(() => {}, 
    () => {
        browser.driver.manage().window().maximize();
        browser.driver.get(browser.params.url);
        const loginPage = new LoginPage();
        loginPage.logIn('trimbleQA@gmail.com', 'Golden81!');
    })
}





