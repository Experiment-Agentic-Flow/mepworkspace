import { browser, ExpectedConditions, promise,  } from 'protractor';
import { protractor } from 'protractor/built/ptor';

export function browserWaitUntilStalenessOf(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.stalenessOf(elementName), timeout);    
}

export async function browserWaitUntilVisibilityOf(elementName, timeout) {
    const until = protractor.ExpectedConditions;
    await browser.wait(until.visibilityOf(elementName), timeout);
}

export function browserWaitUntilInvisibilityOf(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.invisibilityOf(elementName), timeout);
}

export async function browserWaitUntilUrlIs(url, timeout) {
    const until = protractor.ExpectedConditions;
    await browser.wait(until.urlIs(url), timeout)
}

export function browserWaitUntilElementIsClickable(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.elementToBeClickable(elementName), timeout);
}

export function browserWaitUntilNot(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.elementToBeClickable(elementName), timeout);
}

export function browserWaitUntilVisibilityOfUsingOr(condition1, condition2, timeout):any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.or(condition1, condition2), timeout);
}

export function browserWaitUntiTitleIs(title, timeout):any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.titleIs(title), timeout);
}


