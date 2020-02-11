import { browser, by } from 'protractor';
import { browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { LogInPasswordFormPage } from './login-password-form.page';

export class LogInEmailFormPage {
    email = browser.driver.findElement(by.id('tsl-email-form')).findElement(by.id('email'));
    nextButton = browser.driver.findElement(by.css('input[value="Next"]'));

    async enterEmail(name: string) {
        await this.email.click();
        await this.email.clear();
        await this.email.sendKeys(name);

        await this.nextButton.click();
        await browser.driver.sleep(2000);
    }
}