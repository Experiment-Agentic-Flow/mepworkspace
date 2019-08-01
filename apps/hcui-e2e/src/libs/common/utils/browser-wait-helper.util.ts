import { browser, ExpectedConditions } from 'protractor';
const until = ExpectedConditions;

export async function browserWaitUntilStalenessOf(elementName, timeout) {
    await browser.wait(until.stalenessOf(elementName), timeout);    
}

export async function browserWaitUntilVisibilityOf(elementName, timeout) {
    await browser.wait(until.visibilityOf(elementName), timeout);
}

export async function browserWaitUntilInvisibilityOf(element, timeout) {
    await browser.wait(until.invisibilityOf(element), timeout);
}

export async function browserWaitUntilUrlIs(url, timeout) {
    await browser.wait(until.urlIs(url), timeout)
}

export async function browserWaitUntilElementIsClickable(elementName, timeout) {
    return await browser.wait(until.elementToBeClickable(elementName), timeout);
}

export async function browserIsElementVisible(element) {
    await browser.wait(until.visibilityOf(element), 5).then((success)=>true, (error)=> false);
}
