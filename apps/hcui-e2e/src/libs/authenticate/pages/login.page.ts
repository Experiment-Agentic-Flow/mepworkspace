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
        const estimatesUrl = browser.baseUrl + '/estimates';
        const customersUrl = browser.baseUrl + '/customers';
        const eulaUrl = browser.baseUrl + '/eula';
        await browser.wait(ExpectedConditions.or(ExpectedConditions.urlIs(estimatesUrl),ExpectedConditions.urlIs(customersUrl),ExpectedConditions.urlIs(eulaUrl)), 12000);
    }
}