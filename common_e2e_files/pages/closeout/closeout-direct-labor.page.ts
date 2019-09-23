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



    public async returnDescriptionTitleName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.descriptionTitle);

        return await this.descriptionTitle.getText();

    };

    public async returnForemanTitleTextBoxName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);

        return await this.foremanTitleTextBox.getText();

    };

    public async returnJourneymanTitleName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanTitle);

        return await this.journeymanTitle.getText();

    };

    public async returnApprenticeTitleName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.apprenticeTitle);

        return await this.apprenticeTitle.getText();
        
    };

    public async clickBlendedRateLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateLink);

        await this.blendedRateLink.click();

    };

    public async clickUseBlendedRateOnPopupButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useBlendedRateOnPopupButton);

        await this.useBlendedRateOnPopupButton.click();

    };

    public async enterValueInBlendedRateCostTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        //this.blendedRateCostTextBox.clear();

        // .clear() causes an error since this is a pre-formatted cell and clearing it removes 
        // the format. Performing a .click() solves this because it highlights all data and it is  
        // deleted when you do a .sendkeys()
        await this.blendedRateCostTextBox.click();

        await this.blendedRateCostTextBox.sendKeys(value);

        await this.blendedRateCostTextBox.sendKeys(protractor.Key.TAB);
        
    };    

    public async returnValueInBlendedRateCostTextBox(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        return await this.blendedRateCostTextBox.getAttribute('value');

    };

    public async enterValueInForemanQuantityTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);
        
        await browser.actions()
            .doubleClick(this.foremanQuantityTextBox)
            .sendKeys(value)
            .perform();
            
    };
    
    public async clickForemanCostTextBox(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);

        await this.foremanCostTextBox.click();

    };

    public async returnValueInForemanQuantityTextBox(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        return await this.foremanQuantityTextBox.getText();

    };

    public async clickCenterGrid(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.centerGrid);

        await this.centerGrid.click();
        
    };

    public async clickUseLineItemCrewRateOnPopupButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateOnPopupButton);

        await this.useLineItemCrewRateOnPopupButton.click();

    };

    public async clickUseLineItemCrewRateCancelOnPopupButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateCancelOnPopupButton);

        await this.useLineItemCrewRateCancelOnPopupButton.click();

    };

    public async enterValueInEditForemanTitleTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);
        
        // Need to click in this field to make editForemanTitleTextBox editable
        await this.foremanTitleTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.editForemanTitleTextBox);

        // the foremanTitleTextBox element is different and only displays the value
        // and this one is needed to actualy edit the Foreman field        
        await this.editForemanTitleTextBox.sendKeys(value);

        // Use the tab to exit the cell
        await this.editForemanTitleTextBox.sendKeys(protractor.Key.TAB);

    };

    public async enterValueInForemanCostTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);
        
        await browser.actions()
        .doubleClick(this.foremanCostTextBox)
        .sendKeys(value)
        .perform();

    };

    public async enterValueInForemanBurdenTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanBurdenTextBox);
        
        await browser.actions()
        .doubleClick(this.foremanBurdenTextBox)
        .sendKeys(value)
        .perform();

    };

    public async enterValueInForemanFringeTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanFringeTextBox);
        
        await browser.actions()
        .doubleClick(this.foremanFringeTextBox)
        .sendKeys(value)
        .perform();

    };

    public async clickOutsideGrid(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.outsideGrid);
        
        await this.outsideGrid.click();

    };

    public async returnForemanTotal(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTotal);
        
        return await this.foremanTotal.getText();

    };

    public async enterValueInJourneymanQuantityTextBox(value): Promise<any> {
        
        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanQuantityTextBox);
        
        await browser.actions()
            .doubleClick(this.journeymanQuantityTextBox)
            .sendKeys(value)
            .perform();

    };

    public async enterValueInJourneymanCostTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanCostTextBox);
        
        await browser.actions()
        .doubleClick(this.journeymanCostTextBox)
        .sendKeys(value)
        .perform();

    };

    public async enterValueInJourneymanBurdenTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanBurdenTextBox);
        
        await browser.actions()
        .doubleClick(this.journeymanBurdenTextBox)
        .sendKeys(value)
        .perform();

    };

    public async enterValueInJourneymanFringeTextBox(value): Promise<any> {
        
        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanFringeTextBox);
        
        await browser.actions()
        .doubleClick(this.journeymanFringeTextBox)
        .sendKeys(value)
        .perform();

    };

    public async returnCrewCostPerHour(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.crewCostPerHour);
        
        return await this.crewCostPerHour.getText();

    };

    public async returnTotalHours(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalHours);
       
        return await this.totalHours.getText();

    };

    public async returnTotalLaborCost(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalLaborCost);
       
        return await this.totalLaborCost.getText();

    };

    public async clickLaborButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.laborButton);
       
        await this.laborButton.click();

    };
 
}; // end CloseoutDirectLaborPage