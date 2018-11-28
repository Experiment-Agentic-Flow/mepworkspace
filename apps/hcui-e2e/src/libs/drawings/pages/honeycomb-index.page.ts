import{browser, by} from 'protractor';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';

export class HoneycombIndexPage{
    drawingsLink = browser.element(by.xpath('//a[@class="btn btn-link"][@href="/drawings"]')); 
    estimateLink = browser.element(by.css('a[href="/estimates"]'));
    userAvatar = browser.element(by.id('userAvatar'));

    clickDrawingsLink(): any {
        this.drawingsLink.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilUrlIs(browser.params.url+'/drawings',100000);
    }

    clickEstimateLink() : any {
        browser.getCurrentUrl().then((url)=>{
            if( url === browser.params.url+'/estimates/view'){
                this.clickDrawingsLink();
            }
        })
        this.estimateLink.click(); 
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilUrlIs(browser.params.url+'/estimates',100000);
    }
}