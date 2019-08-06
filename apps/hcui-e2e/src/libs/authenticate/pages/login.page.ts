import { browser, by, ExpectedConditions } from 'protractor';

export class LoginPage {
    username = browser.driver.findElement(by.id('user'));
    password = browser.driver.findElement(by.id('password'));
    signInButton = browser.driver.findElement(by.id('signin'));

    async login(name: string, password: string) {
        await this.username.clear();
        await this.username.sendKeys(name);

        await this.password.clear();
        await this.password.sendKeys(password);

        await this.signInButton.click();

        await browser.wait(ExpectedConditions.or(
            ExpectedConditions.urlIs(browser.baseUrl + '/estimates'),
            ExpectedConditions.urlIs(browser.baseUrl + '/customers'),
            ExpectedConditions.urlIs(browser.baseUrl + '/eula')), 12000);
    }
}