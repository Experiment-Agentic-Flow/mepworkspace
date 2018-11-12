import{browser, by} from 'protractor';

export class HoneycombIndexPage{
    drawingsLink = browser.element(by.cssContainingText("span.dx-menu-item-text","Drawing")); 
    menuBar = browser.element(by.className('dx-menu-horizontal'));    
<<<<<<< HEAD
    estimateLink = browser.element(by.cssContainingText("span.dx-menu-item-text","Estimate")); 
    createEstimateButton = browser.element(by.cssContainingText("span.dx-button-text","Create your first estimate")); 
    viewExistingEstimatesButton = browser.element(by.cssContainingText("span.dx-button-text",'View Existing Estimates'));
=======
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c

    clickDrawingsLink(): any {
        this.drawingsLink.click();
    }
<<<<<<< HEAD

    clickEstimateLink() : any {
        this.estimateLink.click();  
    }

    clickCreateEstimateButton() : any {
        this.createEstimateButton.click();
    }

    clickViewExistingEstimatesButton() : any {
        this.viewExistingEstimatesButton.click();
    }
=======
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c
}