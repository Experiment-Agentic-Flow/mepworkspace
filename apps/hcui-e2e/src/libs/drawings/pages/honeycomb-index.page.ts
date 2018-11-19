import{browser, by} from 'protractor';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';

export class HoneycombIndexPage{
    drawingsLink = browser.element(by.xpath('//a[@class="btn btn-link"][@href="/drawings"]')); 
    menuBar = browser.element(by.className('dx-menu-horizontal'));    
    estimateLink = browser.element(by.css('a[href="/estimates"]'));
    userAvatar = browser.element(by.css('#userAvatar'));

    clickDrawingsLink(): any {
        this.drawingsLink.click();
        browser.driver.wait(result=>{
            const honeycombIndexPage = new HoneycombIndexPage();
            return honeycombIndexPage.estimateLink.isDisplayed();
        },100000);
    }

    clickEstimateLink() : any {
        browser.getCurrentUrl().then((url)=>{
            if( url === 'http://localhost:4200/estimates/view'){
                this.clickDrawingsLink();
            }
        })
        this.estimateLink.click(); 
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilUrlIs("http://localhost:4200/estimates",100000);
    }
}