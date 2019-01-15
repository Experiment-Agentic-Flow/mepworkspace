import { browser, by } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page'

export class LoginPage {
    username = browser.driver.findElement(by.id('user'));
    password = browser.driver.findElement(by.id('password'));
    signInButton = browser.driver.findElement(by.id('signin'));
    loginForm = browser.element(by.id('loginForm'));
    userAvatar = browser.element(by.id('userAvatar'));

    login(name: string, password: string) {
        const honeycombIndexPage = new HoneycombIndexPage();

        this.username.clear();
        this.username.sendKeys(name);

        this.password.clear();
        this.password.sendKeys(password);

        this.signInButton.click();
        browser.driver.wait(result=>{
            return honeycombIndexPage.estimateLink.isDisplayed();
        }, 100000);
    }
}