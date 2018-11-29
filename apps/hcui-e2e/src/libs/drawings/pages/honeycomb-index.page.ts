import{browser, by} from 'protractor';
import { browserWaitUntilUrlIs } from '../utils/browser-wait-helper.util';
import { navigateToEstimatesPage } from '../utils/navigation-helper.util';

export class HoneycombIndexPage{
    drawingsLink = browser.element(by.xpath('//a[@class="btn btn-link"][@href="/drawings"]')); 
    estimateLink = browser.element(by.css('a[href="/estimates"]'));
    userAvatar = browser.element(by.id('userAvatar'));

    clickDrawingsLink(): any {
        this.drawingsLink.click();
        browserWaitUntilUrlIs("http://localhost:4200/drawings",1000);
    }

    clickEstimateLink() : any {
        navigateToEstimatesPage();
        this.estimateLink.click(); 
        browserWaitUntilUrlIs("http://localhost:4200/estimates",1000);
    }
}