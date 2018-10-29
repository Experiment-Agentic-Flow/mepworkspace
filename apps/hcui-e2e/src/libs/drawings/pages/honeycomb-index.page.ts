import{browser, by} from 'protractor';

export class HoneycombIndexPage{
    drawingsLink = browser.element(by.cssContainingText("span.dx-menu-item-text","Drawing")); 
    menuBar = browser.element(by.className('dx-menu-horizontal'));    
    estimateLink = browser.element(by.cssContainingText("span.dx-menu-item-text","Estimate")); 
    createEstimateButton = browser.element(by.cssContainingText("span.dx-button-text","Create your first estimate")); 
    viewExistingEstimatesButton = browser.element(by.cssContainingText("span.dx-button-text",'View Existing Estimates'));

    clickDrawingsLink(): any {
        this.drawingsLink.click();
    }

    clickEstimateLink() : any {
        this.estimateLink.click();  
    }

    clickCreateEstimateButton() : any {
        this.createEstimateButton.click();
    }

    clickViewExistingEstimatesButton() : any {
        this.viewExistingEstimatesButton.click();
    }
}