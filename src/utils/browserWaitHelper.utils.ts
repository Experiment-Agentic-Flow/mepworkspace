/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor} from 'protractor';

export class BrowserWaitHelper {

    readonly timeout = 5000;

    async waitForElement(ele:any, message:string) {
        const EC = protractor.ExpectedConditions;
        await browser.wait(EC.visibilityOf(ele), this.timeout,message);
    }

    async waitForButton(ele) {
        const EC = protractor.ExpectedConditions;
        await browser.wait(EC.presenceOf(ele), this.timeout, `${ele.getText()} button is not present.`);
    }

    async waitForElementToBeClickable(ele) {
        const EC = protractor.ExpectedConditions;
        await browser.wait(EC.elementToBeClickable(ele), this.timeout);
    }

    async waitForTextToBePresentInElement(ele, txt) {
        const EC = protractor.ExpectedConditions;
        await browser.wait(EC.textToBePresentInElement(ele, txt), this.timeout, `${ele.getText()} is not equal with ${txt}`);
    }

}