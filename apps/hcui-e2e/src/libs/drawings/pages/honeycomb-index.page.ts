import{browser, by} from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';

export class HoneycombIndexPage{
    drawingsLink = browser.element(by.cssContainingText("span.dx-menu-item-text","Drawing")); 
    menuBar = browser.element(by.className('dx-menu-horizontal'));    
    estimateLink = browser.element(by.css('a[href="/estimates"]'));

    clickDrawingsLink(): any {
        this.drawingsLink.click();
    }

    clickEstimateLink() : any {
        this.estimateLink.click(); 
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilUrlIs("http://localhost:4200/estimates",100000);
    }
}