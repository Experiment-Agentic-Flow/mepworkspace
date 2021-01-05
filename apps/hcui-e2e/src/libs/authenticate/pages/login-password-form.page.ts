import { browser, by, ExpectedConditions } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class LogInPasswordFormPage {
    password = browser.driver.findElement(by.id('password'));
    signInButton = browser.driver.findElement(by.id('submit'));

    async enterPassword(password: string): Promise<void> {  
        await this.password.clear();
        await this.password.sendKeys(password);

        await browser.driver.sleep(5000);
    }

    async login(){
        await this.signInButton.click();

        await browser.wait(ExpectedConditions.or(
            ExpectedConditions.urlIs(browser.baseUrl),
            ExpectedConditions.urlIs(browser.baseUrl + '/estimates'),
            ExpectedConditions.urlIs(browser.baseUrl + '/customers'),
            ExpectedConditions.urlIs(browser.baseUrl + '/eula')), 100000);
    }
}