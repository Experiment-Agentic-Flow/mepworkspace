import { browser, by, element, protractor } from 'protractor';

export class LogInEmailFormPage {
    email = browser.driver.findElement(by.css('[name="username"]'));
    nextButton = browser.driver.findElement(by.css('[name="username-submit"]'));
    acceptCookiesButton = element(by.id("onetrust-accept-btn-handler"));

    async acceptAllCookies() {
        await browser.wait(protractor.ExpectedConditions.visibilityOf(this.acceptCookiesButton));
        await this.acceptCookiesButton.click();
    }

    async enterEmail(name: string) {
        await this.email.click();
        await this.email.clear();
        await this.email.sendKeys(name);

        await this.nextButton.click();
        await browser.driver.sleep(2000);
    }
}