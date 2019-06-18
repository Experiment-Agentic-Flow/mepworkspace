import { browser, ElementFinder, element, by, protractor } from 'protractor';

export class BrowserWaitHelper {
    //Method to wait for specific element in webpage
    waitForElement(ele): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.visibilityOf(ele), 60000);
    };

    //Method to wait for invisibility of specific element in webpage
    waitForInvisibilityOfElement(ele): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.invisibilityOf(ele), 60000);
    };

    //Method to wait until expected text is present in element
    waitForTextToBePresentInElement(ele, txt): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.textToBePresentInElement(ele, txt), 60000);
    }

    //Method to make sure that an element is attached to the DOM of the page
    waitForStalenessOfElement(ele): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.stalenessOf(ele), 60000);
    }

    // Method to wait for the element to be clickable.
    waitForElementToBeClickable(ele): any {
        const EC = protractor.ExpectedConditions;
        browser.wait(EC.elementToBeClickable(ele), 5000);
    }
}