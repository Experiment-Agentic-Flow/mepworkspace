import { browser, ExpectedConditions, promise,  } from 'protractor';
import { protractor } from 'protractor/built/ptor';

export function browserWaitUntilStalenessOf(elementName, timeout): any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.stalenessOf(elementName), timeout);    
}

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

export function browserWaitUntilVisibilityOfUsingOr(condition1, condition2, timeout):any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.or(condition1, condition2), timeout);
}

export function browserWaitUntiTitleIs(title, timeout):any {
    const until = protractor.ExpectedConditions;
    browser.wait(until.titleIs(title), timeout);
}

export function browserWaitUntilUrlRedirectionIsComplete(timeout) : any {
    browser.wait(()=>{
        return browser.getCurrentUrl().then((currentUrl)=>{
            const urlLength = currentUrl.toString().length;
            if(urlLength<=40 && urlLength>20) return true;
            else return false;
        })
    },timeout)
}


