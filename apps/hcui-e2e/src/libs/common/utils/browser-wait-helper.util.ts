import { browser, ExpectedConditions } from 'protractor';
const until = ExpectedConditions;

export function browserWaitUntilStalenessOf(elementName, timeout): any {
    browser.wait(until.stalenessOf(elementName), timeout);    
}

export async function browserWaitUntilVisibilityOf(elementName, timeout) {
    await browser.wait(until.visibilityOf(elementName), timeout);
}

export function browserWaitUntilInvisibilityOf(elementName, timeout): any {
    browser.wait(until.invisibilityOf(elementName), timeout);
}

export async function browserWaitUntilUrlIs(url, timeout) {
    await browser.wait(until.urlIs(url), timeout)
}

export function browserWaitUntilElementIsClickable(elementName, timeout): any {
    browser.wait(until.elementToBeClickable(elementName), timeout);
}

export function browserWaitUntilNot(elementName, timeout): any {
    browser.wait(until.elementToBeClickable(elementName), timeout);
}

export function browserWaitUntilVisibilityOfUsingOr(condition1, condition2, timeout):any {
    browser.wait(until.or(condition1, condition2), timeout);
}

export function browserWaitUntiTitleIs(title, timeout):any {
    browser.wait(until.titleIs(title), timeout);
}


