import { browser, ExpectedConditions,  } from 'protractor';
import { protractor } from 'protractor/built/ptor';

export function browserWaitUntilVisibilityOf(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.visibilityOf(elementName), timeout);
}

export function browserWaitUntilInvisibilityOf(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.invisibilityOf(elementName), timeout);
}

export function browserWaitUntilUrlIs(url, timeout): any{
    const until = protractor.ExpectedConditions;
    browser.wait(until.urlIs(url), timeout)
}

export function browserWaitUntilElementIsClickable(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.elementToBeClickable(elementName), timeout);
}

export function browserWaitUntilNot(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.elementToBeClickable(elementName), timeout);
}

export function browserWaitUntilConditionIsTrue(elementName, timeout) : any {
    browser.wait(()=>{},timeout)
}

export function browserWaitUntilVisibilityOfUsingOr(condition1, condition2, timeout):any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.or(condition1,condition2), timeout);
}

