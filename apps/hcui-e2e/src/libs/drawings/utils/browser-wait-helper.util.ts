import { browser, by, element, $, $$ } from 'protractor';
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

    browserWaitUntilElementIsClickable(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
        browser.wait(until.elementToBeClickable(elementName),timeout, 'Element taking too long to appear in the DOM - elementToBeClickable');
    }

    browserWaitUntilDataGridChanges(elementName, timeout): any {
        const until = protractor.ExpectedConditions;
    }

    browserWaitUntilUrlIs(url,timeout):any{
        const until = protractor.ExpectedConditions;
        browser.wait(until.urlIs(url),timeout)
    }

    browserWaitUntilUrlIsAfterLogin(url,timeout):any{
        const until = protractor.ExpectedConditions;
        browser.driver.wait(until.urlIs(url),timeout)
    }

};