import { browser, by, element, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';
 
export class CloseoutDirectLaborPage {       

    // titles    
    descriptionTitle = element(by.css('[aria-label="Column Description"]'));
    journeymanTitle = element.all(by.css('[data-test-field="description"]')).get(1);
    apprenticeTitle = element.all(by.css('[data-test-field="description"]')).get(2);
    centerGrid = element(by.css('[class="direct-labor-header"]'));
      
    // links
    rateTableDropdown = element(by.id('rateTypeSelect')).element(by.css('[class="ng-arrow-wrapper"]'));    
    blendedRateLink = element(by.css('[class="col-3 rate-section-title"]'));

    // buttons
    useBlendedRateOnPopupButton = element.all(by.id('btnSwitch')).get(0);
    useLineItemCrewRateOnPopupButton = element.all(by.id('btnSwitch')).get(1);
    useLineItemCrewRateCancelOnPopupButton = element.all(by.id('btnCancel')).get(1);
    laborButton = element(by.id('btnNext'));

    // Direct Labor Blended Rate text boxes - blended rate is now Average crew rate as of 10/7/2019
    blendedRateCostTextBox = element.all(by.css('[class="dx-texteditor-input"]')).get(0);
    averageCrewRateCostTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="cost"]'));
    averageCrewRateCostTextBox2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[class="dx-texteditor-input"]'));    

    // Rate table dropdown fields
    averageCrewRateDropdown = element(by.css('[ng-reflect-ng-item-label="Average crew rate"]'));
    calculatedCrewRateDropdown = element(by.css('[ng-reflect-ng-item-label="Calculated crew rate"]'));    
    
    // Direct Labor Foreman text boxes
    foremanTitleTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="1"]')).element(by.css('[data-test-field="description"]'));
    editForemanTitleTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="1"]')).element(by.css('[class="dx-texteditor-input"]'));
    foremanQuantityTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="quantity"]'));
    foremanQuantityTextBox2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));    
    foremanCostTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="3"]')).element(by.css('[data-test-field="cost"]'));    
    foremanCostTextBox2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="3"]')).element(by.css('[class="dx-texteditor-input"]'));    
    foremanBurdenTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="4"]')).element(by.css('[data-test-field="burden"]'));        
    foremanBurdenTextBox2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="4"]')).element(by.css('[class="dx-texteditor-input"]'));
    foremanFringeTextBox = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="5"]')).element(by.css('[data-test-field="fringe"]'));
    foremanFringeTextBox2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="5"]')).element(by.css('[class="dx-texteditor-input"]'));    
    foremanTotal = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="total"]'));
    
    // used to click outside of the grid so the cells are no longer in edit mode
    outsideGrid = element(by.css('[class="col py-2"]'));

    // Direct Labor Journeyman text boxes
    journeymanQuantityTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="quantity"]'));
    journeymanQuantityTextBox2 = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));
    journeymanCostTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="3"]')).element(by.css('[data-test-field="cost"]'));
    journeymanCostTextBox2 = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="3"]')).element(by.css('[class="dx-texteditor-input"]'));
    journeymanBurdenTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="4"]')).element(by.css('[data-test-field="burden"]'));
    journeymanBurdenTextBox2 = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="4"]')).element(by.css('[class="dx-texteditor-input"]'));
    journeymanFringeTextBox = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="5"]')).element(by.css('[data-test-field="fringe"]'));
    journeymanFringeTextBox2 = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="5"]')).element(by.css('[class="dx-texteditor-input"]'));
    
    // Totals at bottom of page
    averageRatePerManHour = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));
    totalHours = element.all(by.css('[class="closeout-footer-labor"]')).get(0).element(by.css('[class="closeout-footer-value"]'));
    totalLaborCost = element.all(by.css('[class="closeout-footer-labor"]')).get(1).element(by.css('[class="closeout-footer-value"]'));
    
    static timeout = 60000;

    public async returnDescriptionTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.descriptionTitle);

        let result = await this.descriptionTitle.getText();

        return result;

    };

    public async returnForemanTitleTextBoxName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);

        let result = await this.foremanTitleTextBox.getText();
        
        return result;

    };

    public async returnJourneymanTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanTitle);

        let result = await this.journeymanTitle.getText();
        
        return result;

    };

    public async returnApprenticeTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.apprenticeTitle);

        let result = await this.apprenticeTitle.getText();
        
        return result;
        
    };

    public async clickBlendedRateLink(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateLink);

        await this.blendedRateLink.click();

    };

    public async clickUseBlendedRateOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useBlendedRateOnPopupButton);

        await this.useBlendedRateOnPopupButton.click();

    };

    public async enterValueInBlendedRateCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        await this.blendedRateCostTextBox.click();

        await this.blendedRateCostTextBox.sendKeys(value);

        await this.blendedRateCostTextBox.sendKeys(protractor.Key.TAB);
        
    };    

    public async returnValueInBlendedRateCostTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);
        
        let result = await this.blendedRateCostTextBox.getAttribute('value');
        
        return result;

    };

    public async enterValueInForemanQuantityTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        await this.foremanQuantityTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox2);

        await this.foremanQuantityTextBox2.clear();
        await this.foremanQuantityTextBox2.sendKeys(value);

        await this.clickOutsideGrid();
                    
    };
    
    public async clickForemanCostTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);

        await this.foremanCostTextBox.click();

    };

    public async returnValueInForemanQuantityTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        let result = await this.foremanQuantityTextBox.getText();
        
        return result;

    };

    public async clickCenterGrid(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.centerGrid);

        await this.centerGrid.click();
        
    };

    public async clickUseLineItemCrewRateOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateOnPopupButton);

        await this.useLineItemCrewRateOnPopupButton.click();

    };

    public async clickUseLineItemCrewRateCancelOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateCancelOnPopupButton);

        await this.useLineItemCrewRateCancelOnPopupButton.click();

    };

    public async enterValueInEditForemanTitleTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);
        
        await this.foremanTitleTextBox.click();

        await this.clickOutsideGrid();

        await this.foremanTitleTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.editForemanTitleTextBox);
     
        await this.editForemanTitleTextBox.sendKeys(value);

        // Use the tab to exit the cell
        await this.editForemanTitleTextBox.sendKeys(protractor.Key.TAB);

    };

    public async enterValueInForemanCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);
        
        await this.foremanCostTextBox.click();
        
        await this.clickOutsideGrid();
        await browser.sleep(1000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);
                
        await this.foremanCostTextBox.click();
        
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox2);
                
        await this.foremanCostTextBox2.sendKeys(value);
        
        await this.clickOutsideGrid();

    };

    public async enterValueInForemanBurdenTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanBurdenTextBox);
        
        await this.foremanBurdenTextBox.click();

        await this.clickOutsideGrid();
        await browser.sleep(1000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanBurdenTextBox);

        await this.foremanBurdenTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanBurdenTextBox2);
        
        await this.foremanBurdenTextBox2.sendKeys(value);

        await this.clickOutsideGrid();

    };

    public async enterValueInForemanFringeTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanFringeTextBox);

        await this.foremanFringeTextBox.click();

        await this.clickOutsideGrid();
        await browser.sleep(1000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanFringeTextBox);

        await this.foremanFringeTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanFringeTextBox2);

        await this.foremanFringeTextBox2.sendKeys(value);

        await this.clickOutsideGrid();

    };

    public async clickOutsideGrid(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.outsideGrid);
        
        await this.outsideGrid.click();

    };

    public async returnForemanTotal(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTotal);
        
        let result = await this.foremanTotal.getText();
        
        return result;

    };

    public async enterValueInJourneymanQuantityTextBox(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanQuantityTextBox);

        await this.journeymanQuantityTextBox.click();

        await this.clickOutsideGrid();
        await browser.sleep(1000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanQuantityTextBox);

        await this.journeymanQuantityTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanQuantityTextBox2);

        await this.journeymanQuantityTextBox2.sendKeys(value);

        await this.clickOutsideGrid();

    };

    public async enterValueInJourneymanCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanCostTextBox);

        await this.journeymanCostTextBox.click();

        await this.clickOutsideGrid();
        await browser.sleep(1000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanCostTextBox);

        await this.journeymanCostTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanCostTextBox2);

        await this.journeymanCostTextBox2.sendKeys(value);

        await this.clickOutsideGrid();

    };

    public async enterValueInJourneymanBurdenTextBox(value): Promise<any> {


        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanBurdenTextBox);

        await this.journeymanBurdenTextBox.click();

        await this.clickOutsideGrid();
        await browser.sleep(1000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanBurdenTextBox);

        await this.journeymanBurdenTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanBurdenTextBox2);

        await this.journeymanBurdenTextBox2.sendKeys(value);

        await this.clickOutsideGrid();

    };

    public async enterValueInJourneymanFringeTextBox(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanFringeTextBox);

        await this.journeymanFringeTextBox.click();

        await this.clickOutsideGrid();
        await browser.sleep(1000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanFringeTextBox);

        await this.journeymanFringeTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanFringeTextBox2);

        await this.journeymanFringeTextBox2.sendKeys(value);

        await this.clickOutsideGrid();

    };

    public async returnAverageRatePerManHour(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageRatePerManHour);
        
        let result = await this.averageRatePerManHour.getText();
        
        return result;

    };

    public async returnTotalHours(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalHours);
       
        let result = await this.totalHours.getText();
        
        return result;

    };

    public async returnTotalLaborCost(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalLaborCost);
       
        let result = await this.totalLaborCost.getText();
        
        return result;

    };

    public async clickLaborButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.laborButton);
       
        await this.laborButton.click();

    };

    public async clickRateTableDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.rateTableDropdown);

        await this.rateTableDropdown.click();

    };

    public async clickAverageCrewRateDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateDropdown);

        await this.averageCrewRateDropdown.click();

    };

    public async clickCalculatedCrewRateDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.calculatedCrewRateDropdown);

        await this.calculatedCrewRateDropdown.click();

    };

    public async enterValueInAverageCrewRateCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateCostTextBox);
        
        await this.averageCrewRateCostTextBox.click();

        await this.clickOutsideGrid();

        await this.averageCrewRateCostTextBox.click();

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateCostTextBox2);

        await this.averageCrewRateCostTextBox2.sendKeys(value);

    };

    public async returnValueInAverageCrewRateCostTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateCostTextBox);

        let result = await this.averageCrewRateCostTextBox.getText();
        
        return result;
    };
 
}; // end CloseoutDirectLaborPage