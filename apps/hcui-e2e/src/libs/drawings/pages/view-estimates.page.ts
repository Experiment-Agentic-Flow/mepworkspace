import { browser, by , $, $$, protractor } from 'protractor';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';
import { CreateEstimatePage } from '../pages/create-estimate.page';

export class ViewEstimatesPage{  
    searchBox = browser.element(by.xpath('//input[@class="dx-texteditor-input"][@role="textbox"]'));
    deleteEstimateButton = browser.element(by.xpath('//div[@class="hoverButtons"]')).element(by.xpath('//dx-button[@hint="Delete"]'));
    deleteEstimatePopUp = browser.element(by.className('dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title')).element(by.xpath('//div[contains(text(),"This cannot be undone")]'));
    yesButtonOnDeleteEstimateDialogue = browser.element(by.css('body > div.dx-dialog.dx-overlay.dx-popup.dx-widget.dx-visibility-change-handler > div > div > div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-bottom.dx-dialog-buttons > div > div.dx-toolbar-center > div:nth-child(1) > div > div > div > span'));
    createEstimateButton = browser.element(by.cssContainingText('span.dx-button-text','Create estimate'));

    clickCreateEstimateButton() : any {
        this.createEstimateButton.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        const createEstimatePage = new CreateEstimatePage();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup,10000);    
    }

    enterEstimateNameInSearchBox(estimateName) : any {
        this.searchBox.click();        
        this.searchBox.sendKeys(estimateName + protractor.Key.ENTER);        
    }

    clickOnSerachedEstimate(estimateName): any {
        browser.element(by.cssContainingText("h5",''+estimateName)).click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilUrlIs('http://localhost:4200/drawings',100000);
    }

    deleteEstimate(estimateName): any {
        browser.actions().mouseMove(browser.element(by.cssContainingText("h5",''+estimateName))).perform();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.deleteEstimateButton,100000);
        this.deleteEstimateButton.click();      
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.deleteEstimatePopUp,100000);
        this.deleteEstimatePopUp.click();
        browser.actions().mouseMove(this.yesButtonOnDeleteEstimateDialogue).perform();
        this.yesButtonOnDeleteEstimateDialogue.click(); 
        browserWaitHelperUtil.browserWaitUntilInvisibilityOf(this.deleteEstimatePopUp,100000);
    }
}