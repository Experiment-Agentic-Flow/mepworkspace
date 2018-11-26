import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';

export class BrowserWaitHelperUtil {
    
    browserWaitUntilVisibilityOf(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
        browser.wait(until.visibilityOf(elementName),timeout);
    }

    browserWaitUntilInvisibilityOf(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
        browser.wait(until.invisibilityOf(elementName),timeout);
    }

    browserWaitUntilUrlIs(url,timeout):any{
        const until = protractor.ExpectedConditions;
        browser.wait(until.urlIs(url),timeout)
    }

    browserWaitUntilElementIsClickable(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
        browser.wait(until.elementToBeClickable(elementName),timeout);
    }
};