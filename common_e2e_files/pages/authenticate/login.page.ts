import { browser, by } from 'protractor';
import { HoneycombIndexPage } from '../../../common_e2e_files/pages/ui-common/honeycomb-index.page'
import { browserWaitUntilUrlIs } from '../../../common_e2e_files/utils/browser-wait-helper.util';

export class LoginPage {
    username = browser.driver.findElement(by.id('user'));
    password = browser.driver.findElement(by.id('password'));
    signInButton = browser.driver.findElement(by.id('signin'));
    loginForm = browser.element(by.id('loginForm'));
    userAvatar = browser.element(by.id('userAvatar'));

    async login(name: string, password: string) {
        await this.username.clear();
        await this.username.sendKeys(name);

        await this.password.clear();
        await this.password.sendKeys(password);

        await this.signInButton.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 10000);
    }
}