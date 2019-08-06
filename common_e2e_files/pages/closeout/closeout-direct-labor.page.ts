import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutDirectLaborPage {   

    
    

    // titles    
    descriptionTitle = element(by.css('[aria-label="Column Description"]'));
    journeymanTitle = element.all(by.css('[data-test-field="description"]')).get(1);
    apprenticeTitle = element.all(by.css('[data-test-field="description"]')).get(2);
    centerGrid = element(by.css('[class="center-grid"]'));
      
    // links
    blendedRateLink = element(by.css('[class="col-3 rate-section-title"]'));

    // buttons
    useBlendedRateOnPopupButton = element.all(by.id('btnSwitch')).get(0);
    useLineItemCrewRateOnPopupButton = element.all(by.id('btnSwitch')).get(1);
    useLineItemCrewRateCancelOnPopupButton = element.all(by.id('btnCancel')).get(1);
    laborButton = element(by.id('btnNext'));

    // Direct Labor Blended Rate text boxes
    blendedRateCostTextBox = element.all(by.css('[class="dx-texteditor-input"]')).get(0);
    
    // Direct Labor Foreman text boxes
    foremanTitleTextBox = element.all(by.css('[data-test-field="description"]')).get(0);
    editForemanTitleTextBox = element.all(by.css('[class="dx-texteditor-input"]')).get(3);
    foremanQuantityTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="quantity"]'));
    foremanCostTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="cost"]'));
    foremanBurdenTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="burden"]'));
    foremanFringeTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="fringe"]'));
    foremanTotal = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="total"]'));
    
    // used to click outside of the grid so the cells are no longer in edit mode
    outsideGrid = element(by.css('[class="col py-2"]'));

    // Direct Labor Journeyman text boxes
    journeymanQuantityTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="quantity"]'));
    journeymanCostTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="cost"]'));
    journeymanBurdenTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="burden"]'));
    journeymanFringeTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="fringe"]'));
    
    // Totals at bottom of page
    crewCostPerHour = element(by.css('[class="crew-cost-value"]'));
    totalHours = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));
    totalLaborCost = element(by.css('[class="closeout-footer-labor"]')).element(by.css('[class="closeout-footer-value"]'));

    
    static timeout = 5000;



    public returnDescriptionTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.descriptionTitle);

        return this.descriptionTitle.getText();

    };

    public returnForemanTitleTextBoxName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);

        return this.foremanTitleTextBox.getText();

    };

    public returnJourneymanTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanTitle);

        return this.journeymanTitle.getText();

    };

    public returnApprenticeTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.apprenticeTitle);

        return this.apprenticeTitle.getText();
        
    };

    public clickBlendedRateLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateLink);

        this.blendedRateLink.click();

    };

    public clickUseBlendedRateOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useBlendedRateOnPopupButton);

        this.useBlendedRateOnPopupButton.click();

    };

    public enterValueInBlendedRateCostTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        //this.blendedRateCostTextBox.clear();

        // .clear() causes an error since this is a pre-formatted cell and clearing it removes 
        // the format. Performing a .click() solves this because it highlights all data and it is  
        // deleted when you do a .sendkeys()
        this.blendedRateCostTextBox.click();

        this.blendedRateCostTextBox.sendKeys(value);

        this.blendedRateCostTextBox.sendKeys(protractor.Key.TAB);
        
    };    

    public returnValueInBlendedRateCostTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        return this.blendedRateCostTextBox.getAttribute('value');

    };

    public enterValueInForemanQuantityTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);
        
        browser.actions()
            .doubleClick(this.foremanQuantityTextBox)
            .sendKeys(value)
            .perform();
            
    };
    
    public clickForemanCostTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);

        this.foremanCostTextBox.click();

    };

    public returnValueInForemanQuantityTextBox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        return this.foremanQuantityTextBox.getText();

    };

    public clickCenterGrid(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.centerGrid);

        this.centerGrid.click();
        
    };

    public clickUseLineItemCrewRateOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateOnPopupButton);

        this.useLineItemCrewRateOnPopupButton.click();

    };

    public clickUseLineItemCrewRateCancelOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateCancelOnPopupButton);

        this.useLineItemCrewRateCancelOnPopupButton.click();

    };

    public enterValueInEditForemanTitleTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);
        
        // Need to click in this field to make editForemanTitleTextBox editable
        this.foremanTitleTextBox.click();

        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.editForemanTitleTextBox);

        // the foremanTitleTextBox element is different and only displays the value
        // and this one is needed to actualy edit the Foreman field        
        this.editForemanTitleTextBox.sendKeys(value);

        // Use the tab to exit the cell
        this.editForemanTitleTextBox.sendKeys(protractor.Key.TAB);

    };

    public enterValueInForemanCostTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);
        
        browser.actions()
        .doubleClick(this.foremanCostTextBox)
        .sendKeys(value)
        .perform();

    };

    public enterValueInForemanBurdenTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanBurdenTextBox);
        
        browser.actions()
        .doubleClick(this.foremanBurdenTextBox)
        .sendKeys(value)
        .perform();

    };

    public enterValueInForemanFringeTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanFringeTextBox);
        
        browser.actions()
        .doubleClick(this.foremanFringeTextBox)
        .sendKeys(value)
        .perform();

    };

    public clickOutsideGrid(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.outsideGrid);
        
        this.outsideGrid.click();

    };

    public returnForemanTotal(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTotal);
        
        return this.foremanTotal.getText();

    };

    public enterValueInJourneymanQuantityTextBox(value): any {
        
        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanQuantityTextBox);
        
        browser.actions()
            .doubleClick(this.journeymanQuantityTextBox)
            .sendKeys(value)
            .perform();

    };

    public enterValueInJourneymanCostTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanCostTextBox);
        
        browser.actions()
        .doubleClick(this.journeymanCostTextBox)
        .sendKeys(value)
        .perform();

    };

    public enterValueInJourneymanBurdenTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanBurdenTextBox);
        
        browser.actions()
        .doubleClick(this.journeymanBurdenTextBox)
        .sendKeys(value)
        .perform();

    };

    public enterValueInJourneymanFringeTextBox(value): any {
        
        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanFringeTextBox);
        
        browser.actions()
        .doubleClick(this.journeymanFringeTextBox)
        .sendKeys(value)
        .perform();

    };

    public returnCrewCostPerHour(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.crewCostPerHour);
        
        return this.crewCostPerHour.getText();

    };

    public returnTotalHours(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalHours);
       
        return this.totalHours.getText();

    };

    public returnTotalLaborCost(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalLaborCost);
       
        return this.totalLaborCost.getText();

    };

    public clickLaborButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.laborButton);
       
        this.laborButton.click();

    };
 
}; // end CloseoutDirectLaborPage