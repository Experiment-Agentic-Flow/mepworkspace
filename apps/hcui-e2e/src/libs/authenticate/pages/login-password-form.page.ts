import { browser, by, ExpectedConditions } from 'protractor';

export class LogInPasswordFormPage {
    password = browser.driver.findElement(by.id('password'));
    signInButton = browser.driver.findElement(by.css('input[value="Sign In"]'));

    async enterPassword(password: string) {       
        await this.password.clear();
        await this.password.sendKeys(password);

        await browser.driver.sleep(5000);
    }

    async login(){
        await this.signInButton.click();

        await browser.wait(ExpectedConditions.or(
            ExpectedConditions.urlIs(browser.baseUrl + '/estimates'),
            ExpectedConditions.urlIs(browser.baseUrl + '/customers'),
            ExpectedConditions.urlIs(browser.baseUrl + '/eula')), 12000);
    }
}