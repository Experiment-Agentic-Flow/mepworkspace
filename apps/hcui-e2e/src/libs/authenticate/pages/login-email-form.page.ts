import { browser, by } from 'protractor';

export class LogInEmailFormPage {
    email = browser.driver.findElement(by.id('tsl-email-form')).findElement(by.id('email'));
    nextButton = browser.driver.findElement(by.css('input[value="Next"]'));

    async enterEmail(name: string, ) {
        await this.email.click();
        await this.email.sendKeys(name);

        await this.nextButton.click();
        await browser.driver.sleep(5000);
    }
}