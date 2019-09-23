import { browser, ExpectedConditions } from 'protractor';
const until = ExpectedConditions;

export function browserWaitUntilStalenessOf(elementName, timeout) {
    return browser.wait(until.stalenessOf(elementName), timeout).catch(()=>{ }) 
}

export function browserWaitUntilVisibilityOf(elementName, timeout) {
    return browser.wait(until.visibilityOf(elementName), timeout).catch(()=>{ });
}

export function browserWaitUntilInvisibilityOf(element, timeout) {
    return browser.wait(until.invisibilityOf(element), timeout).catch((er)=>{ console.log("invisibilityOf threw error " + er); })
}

export function browserWaitUntilUrlIs(url, timeout) {
    return browser.wait(until.urlIs(url), timeout).catch(()=>{ })
}

export async function browserWaitUntilElementIsClickable(elementName, timeout) {
    return await browser.wait(until.elementToBeClickable(elementName), timeout).catch(()=>{ })
}

export function browserIsElementVisible(element) {
    return browser.wait(until.visibilityOf(element), 20).then(()=> true, ()=>false).catch(()=>false)
}

export async function browserWaitUntilExpression(predicate: ()=> Promise<boolean>, timeoutMilliseconds: number = 30000) {
    while (!(await predicate()) && timeoutMilliseconds > 0) { 
        await new Promise(resolve => setTimeout(() => resolve(true), 1000));
        timeoutMilliseconds -= 1000;
    }

    return timeoutMilliseconds !== 0;
}
