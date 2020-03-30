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

    //Method to chain a number of expected conditions using 'or'
    waitForExpectedConditionsUsingOr(ele, txt1, txt2): any {
        const EC = protractor.ExpectedConditions;
        const containsEC1 = EC.textToBePresentInElementValue(ele, txt1);
        const containsEC2 = EC.textToBePresentInElementValue(ele, txt2);
        browser.wait(EC.or(containsEC1, containsEC2),1000);

    }

}