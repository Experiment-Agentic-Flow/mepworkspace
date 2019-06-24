import { browser, by } from 'protractor';

export class BusyIndicatorPage {
    busyIndicator = browser.element.all(by.css('[data-test="mep-busy-spinner"]')).first();

    isBusyIndicatorDisplayed() : any {
        return this.busyIndicator.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }
}