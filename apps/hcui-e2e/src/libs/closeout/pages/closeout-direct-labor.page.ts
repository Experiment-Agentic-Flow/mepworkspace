import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';


 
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
    calculatedCrewRateDropdown = element(by.css('.ng-option-label'));
    
    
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

    
    static timeout = 5000;

    averageAndCalculatedcrewRateCostHeader = element(by.css('[data-test-header="cost"]'));
    calculatedCrewRateTotalHeader = element(by.css('[data-test-header="total"]'));

    projectTotal = element.all(by.css('.total-value')).last();
    directLabourTitle = browser.element(by.css('.direct-labor-header'));
    directLabourText = browser.element(by.css('.direct-labor-text'));
    totallabourCostTitle = browser.element.all(by.css('.closeout-footer-title')).last();
    totalLabourHoursTitle = browser.element.all(by.css('.total-title')).first();
    estimateTotalTitle = browser.element.all(by.css('.total-title')).last();
    quantityTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Quantity"]'));
    costTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Cost"]'));
    burdenTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Burden"]'));
    fringeTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Fringe"]'));
    totalTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Total"]'));
    descriptionTextBoxes = browser.element.all(by.css('[data-test-field="description"]'));
    quantityTextBoxes = browser.element.all(by.css('[data-test-field="quantity"]'));
    costTextBoxes = browser.element.all(by.css('[data-test-field="cost"]'));
    burdenTextBoxes = browser.element.all(by.css('[data-test-field="burden"]'));
    fringeTextBoxes = browser.element.all(by.css('[data-test-field="fringe"]'));
    totalTextBoxes = browser.element.all(by.css('[data-test-field="total"]'));

    public async returnDescriptionTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.descriptionTitle);

        return await this.descriptionTitle.getText();

    };

    public async returnForemanTitleTextBoxName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);

        return await this.foremanTitleTextBox.getText();

    };

    public async returnJourneymanTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanTitle);

        return await this.journeymanTitle.getText();

    };

    public async returnApprenticeTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.apprenticeTitle);

        return await this.apprenticeTitle.getText();
        
    };

    public async clickBlendedRateLink(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateLink);

        await this.blendedRateLink.click();
        await browser.sleep(5000);

    };

    public async clickUseBlendedRateOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useBlendedRateOnPopupButton);

        await this.useBlendedRateOnPopupButton.click();
        await browser.sleep(5000);

    };

    public async enterValueInBlendedRateCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        await this.blendedRateCostTextBox.click();
        await browser.sleep(5000);

        await this.blendedRateCostTextBox.sendKeys(value);
        await browser.sleep(5000);

        await this.blendedRateCostTextBox.sendKeys(protractor.Key.TAB);
        await browser.sleep(5000);
        
    };    

    public async returnValueInBlendedRateCostTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.blendedRateCostTextBox);

        return await this.blendedRateCostTextBox.getAttribute('value');

    };

    public async enterValueInForemanQuantityTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        await this.foremanQuantityTextBox.click();
        await browser.sleep(5000);

        await this.foremanQuantityTextBox2.sendKeys(value);
        await browser.sleep(5000);
                    
    };
    
    public async clickForemanCostTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);

        await this.foremanCostTextBox.click();
        await browser.sleep(5000);

    };

    public async returnValueInForemanQuantityTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanQuantityTextBox);

        return await this.foremanQuantityTextBox.getText();

    };

    public async clickCenterGrid(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.centerGrid);

        await this.centerGrid.click();
        await browser.sleep(5000);
        
    };

    public async clickUseLineItemCrewRateOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateOnPopupButton);

        await this.useLineItemCrewRateOnPopupButton.click();
        await browser.sleep(5000);

    };

    public async clickUseLineItemCrewRateCancelOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.useLineItemCrewRateCancelOnPopupButton);

        await this.useLineItemCrewRateCancelOnPopupButton.click();
        await browser.sleep(5000);

    };

    public async enterValueInEditForemanTitleTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTitleTextBox);
        
        await this.foremanTitleTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.foremanTitleTextBox.click();
        await browser.sleep(5000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.editForemanTitleTextBox);
     
        await this.editForemanTitleTextBox.sendKeys(value);
        await browser.sleep(5000);

        // Use the tab to exit the cell
        await this.editForemanTitleTextBox.sendKeys(protractor.Key.TAB);
        await browser.sleep(5000);

    };

    public async enterValueInForemanCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanCostTextBox);
        
        await this.foremanCostTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.foremanCostTextBox.click();
        await browser.sleep(5000);

        await this.foremanCostTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async enterValueInForemanBurdenTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanBurdenTextBox);
        
        await this.foremanBurdenTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.foremanBurdenTextBox.click();
        await browser.sleep(5000);

        await this.foremanBurdenTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async enterValueInForemanFringeTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanFringeTextBox);

        await this.foremanFringeTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.foremanFringeTextBox.click();
        await browser.sleep(5000);

        await this.foremanFringeTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async clickOutsideGrid(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.outsideGrid);
        
        await this.outsideGrid.click();
        await browser.sleep(5000);

    };

    public async returnForemanTotal(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.foremanTotal);
        
        return await this.foremanTotal.getText();

    };

    public async enterValueInJourneymanQuantityTextBox(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanQuantityTextBox);

        await this.journeymanQuantityTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.journeymanQuantityTextBox.click();
        await browser.sleep(5000);

        await this.journeymanQuantityTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async enterValueInJourneymanCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanCostTextBox);

        await this.journeymanCostTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.journeymanCostTextBox.click();
        await browser.sleep(5000);

        await this.journeymanCostTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async enterValueInJourneymanBurdenTextBox(value): Promise<any> {


        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanBurdenTextBox);

        await this.journeymanBurdenTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.journeymanBurdenTextBox.click();
        await browser.sleep(5000);

        await this.journeymanBurdenTextBox2.sendKeys(value);
        await browser.sleep(5000);


    };

    public async enterValueInJourneymanFringeTextBox(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.journeymanFringeTextBox);

        await this.journeymanFringeTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.journeymanFringeTextBox.click();
        await browser.sleep(5000);

        await this.journeymanFringeTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async returnAverageRatePerManHour(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageRatePerManHour);
        
        return await this.averageRatePerManHour.getText();

    };

    public async returnTotalHours(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalHours);
       
        return await this.totalHours.getText();

    };

    public async returnTotalLaborCost(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.totalLaborCost);
       
        return await this.totalLaborCost.getText();

    };

    public async clickLaborButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.laborButton);
       
        await this.laborButton.click();
        await browser.sleep(5000);

    };

    public async clickRateTableDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.rateTableDropdown);

        await this.rateTableDropdown.click();
        await browser.sleep(5000);

    };

    public async clickAverageCrewRateDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateDropdown);

        await this.averageCrewRateDropdown.click();
        await browser.sleep(5000);

    };

    public async clickCalculatedCrewRateDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.calculatedCrewRateDropdown);

        await this.calculatedCrewRateDropdown.click();
        await browser.sleep(5000);

    };

    public async enterValueInAverageCrewRateCostTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateCostTextBox);
        
        await this.averageCrewRateCostTextBox.click();
        await browser.sleep(5000);

        await this.clickOutsideGrid();
        await browser.sleep(5000);

        await this.averageCrewRateCostTextBox.click();
        await browser.sleep(5000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateCostTextBox2);

        await this.averageCrewRateCostTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async returnValueInAverageCrewRateCostTextBox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutDirectLaborPage.timeout, this.averageCrewRateCostTextBox);

        return await this.averageCrewRateCostTextBox.getText();
    };

    async getAverageOrCalculatedCrewRateCostHeader(): Promise<string>{
        return await this.averageAndCalculatedcrewRateCostHeader.getText();
    }

    async getCalculatedCrewRateTotalHeader(): Promise<string>{
        return await this.calculatedCrewRateTotalHeader.getText();
    }

    async getProjectTotal(): Promise<string>{
        return await this.projectTotal.getText();
    }

    async getDirectLabourTitle(): Promise<string>{
        return await this.directLabourTitle.getText();
    }

    async getDirectLabourText(): Promise<string>{
        return await this.directLabourText.getText();
    }

    async getTotalLabourCostTitle(): Promise<string>{
        return await this.totallabourCostTitle.getText();
    }

    async getTotalLabourHoursTitle(): Promise<string>{
        return await this.totalLabourHoursTitle.getText();
    }

    async getEstimateTotalTitle(): Promise<string>{
        return await this.estimateTotalTitle.getText();
    }

    async getLabourButtonText(): Promise<string>{
        return await this.laborButton.getText();
    }

    async isDescriptionColumnTitleDisplayed(): Promise<boolean> {
        return this.descriptionTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isQuantityColumnTitleDisplayed(): Promise<boolean> {
        return this.quantityTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isCostColumnTitleDisplayed(): Promise<boolean> {
        return this.costTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isBurdenColumnTitleDisplayed(): Promise<boolean> {
        return this.burdenTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isFringeColumnTitleDisplayed(): Promise<boolean> {
        return this.fringeTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isTotalColumnTitleDisplayed(): Promise<boolean> {
        return this.totalTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isDescriptionColumnTextboxesDisplayed(): Promise<number> {
        return this.descriptionTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isQuantityColumnTextboxesDisplayed(): Promise<number> {
        return this.quantityTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isCostColumnTextboxesDisplayed(): Promise<number> {
        return this.costTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isBurdenColumnTextboxesDisplayed(): Promise<number> {
        return this.burdenTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isFringeColumnTextboxesDisplayed(): Promise<number> {
        return this.fringeTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isTotalColumnTextboxesDisplayed(): Promise<number> {
        return this.totalTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

}; // end CloseoutDirectLaborPage