import{ browser, by } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';


export class TakeoffPage {
    trimbleLogo = browser.element(by.id('logo_hide'));
    drawingsLink = browser.element(by.css('a[href="/drawings"]'));

    clickTrimbleLogo() : any {
        this.trimbleLogo.click();
        browserWaitUntilVisibilityOf(this.drawingsLink,2000);
    }

    clickDrawingsLink() : any {
        this.drawingsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings',2000);
    }
}

