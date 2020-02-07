/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser, protractor, ElementFinder} from 'protractor';

export class BrowserWaitHelper {
    readonly timeout = 5000;
    readonly EC = protractor.ExpectedConditions;

    async verifyElementPresence(element:ElementFinder, message:string) {
        await browser.wait(this.EC.presenceOf(element), this.timeout, message);
    }

    async verifyElementVisibility(element:ElementFinder, message:string){
        await browser.wait(this.EC.visibilityOf(element), this.timeout, message);
    }

    async waitForElementToBeClickable(element:ElementFinder) {
        await browser.wait(this.EC.elementToBeClickable(element), this.timeout);
    }

    async verifyElementTextPresence(element:ElementFinder, text:string){
        await browser.wait(this.EC.textToBePresentInElement(element, text), this.timeout, `${element} does not contain ${text}`);  
    }
}