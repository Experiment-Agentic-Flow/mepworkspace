import { browser, by } from 'protractor';

export class BusyIndicatorPage {
    busyIndicator = browser.element.all(by.css('[data-test="mep-busy-spinner"]')).first();

    async isBusyIndicatorDisplayed() {
        const display = await this.busyIndicator.getCssValue('display');
        return display === 'block';
    }
}