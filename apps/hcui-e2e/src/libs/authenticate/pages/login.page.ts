import { browser, by } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page'
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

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
        browser.sleep(1000)
        //browserWaitUntilUrlIs(browser.baseUrl,10000);
    }
}