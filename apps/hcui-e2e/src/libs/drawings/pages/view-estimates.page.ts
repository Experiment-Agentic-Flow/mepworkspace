import { browser, by , $, $$, protractor } from 'protractor';

export class ViewEstimatesPage{    
    searchBox = browser.element(by.css('body > div > mep-root > div.h-100 > mep-view > div > div > div.row > div > dx-text-box > div > input'));
    //searchedEstimate = browser.element(by.cssContainingText("div.price.large-text",'Upload Drawings Test'));
    deleteEstimateButton = browser.element(by.css('body > div > mep-root > div.h-100 > mep-view > div > div > div.images > div:nth-child(1) > div > div.item-content > div > dx-button:nth-child(1)'));
    yesButtonOnDeleteEstimateDialogue = browser.element(by.css('body > div.dx-dialog.dx-overlay.dx-popup.dx-widget.dx-visibility-change-handler > div > div > div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-bottom.dx-dialog-buttons > div > div.dx-toolbar-center > div:nth-child(1) > div > div > div'));    
    deleteEstimatePoUp = browser.element(by.css('body > div.dx-dialog.dx-overlay.dx-popup.dx-widget.dx-visibility-change-handler > div > div > div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title'));
    searchedEstimate = browser.element(by.css('body > div > mep-root > div.h-100 > mep-view > div > div > div.images > div > div > div.item-options > div > div.price.large-text'));

    enterTheEstimateNameInSearchBox(estimateName) : any {
        this.searchBox.clear();
        this.searchBox.sendKeys(estimateName + protractor.Key.ENTER);        
    }

    clickOnSerachedEstimate(): any {
        this.searchedEstimate.click();
    }

    deleteEstimate(): any {
        this.deleteEstimateButton.click();
        browser.sleep(1000);
        this.deleteEstimatePoUp.click();
        browser.actions().mouseMove(this.yesButtonOnDeleteEstimateDialogue).perform();
        browser.sleep(500);
        this.yesButtonOnDeleteEstimateDialogue.click();
        browser.sleep(5000);
    }
}