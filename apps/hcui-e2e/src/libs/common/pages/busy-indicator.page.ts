import { browser, by } from 'protractor';
import { browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';

export class BusyIndicatorPage {
    busyIndicator = browser.element.all(by.css('[data-test="mep-busy-spinner"]')).first();

    async isBusy() {
       const result = await browserWaitUntilExpression(async()=> await this.busyIndicator.getCssValue('display') === 'block', 5000, 100);
       return result
    }
}