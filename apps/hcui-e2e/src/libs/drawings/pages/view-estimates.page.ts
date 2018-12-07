import { browser, by , protractor } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from '../utils/browser-wait-helper.util';
import { CreateEstimatePage } from '../pages/create-estimate.page';

export class ViewEstimatesPage{  
    searchBox = browser.element(by.xpath('//input[@class="dx-texteditor-input"][@role="textbox"]'));
    deleteEstimateButton = browser.element(by.xpath('//div[@class="hoverButtons"]')).element(by.xpath('//dx-button[@hint="Delete"]'));
    //deleteEstimatePopUp = browser.element(by.className('dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title')).element(by.xpath('//div[contains(text(),"This cannot be undone")]'));
    deleteEstimatePopUp = browser.element(by.className('dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable'));
    //deleteEstimatePopUp = browser.element(by.cssContainingText('div.dx-dialog-message','Are you sure you want to delete the estimateTEST?  This cannot be undone'));
    yesButtonOnDeleteEstimateDialogue = this.deleteEstimatePopUp.element(by.cssContainingText('span.dx-button-text','Yes'));
    //yesButtonOnDeleteEstimateDialogue = browser.element(by.css('body > div.dx-dialog.dx-overlay.dx-popup.dx-widget.dx-visibility-change-handler > div > div > div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-bottom.dx-dialog-buttons > div > div.dx-toolbar-center > div:nth-child(1) > div > div > div > span'));
    createEstimateButton = browser.element(by.cssContainingText('span.dx-button-text','Create estimate'));

    clickCreateEstimateButton() : any {
        const createEstimatePage = new CreateEstimatePage();

        this.createEstimateButton.click();        
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup,1000);    
    }

    enterEstimateNameInSearchBox(estimateName) : any {
        this.searchBox.click();        
        this.searchBox.sendKeys(estimateName + protractor.Key.ENTER); 
        browserWaitUntilVisibilityOf(browser.element(by.cssContainingText("h5", '' + estimateName)), 250000);       
    }

    clickOnSerachedEstimate(estimateName): any {
        browser.element(by.cssContainingText("h5",''+estimateName)).click();
        browserWaitUntilUrlIs(browser.params.url+'/drawings',1000);
    }

    getNumberOfEstimates(estimateName) : any {
        return browser.element.all(by.cssContainingText("h5", '' + estimateName)).count();
    }

}