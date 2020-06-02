import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';


 
export class CloseoutIndirectLaborPage {   

    
    
    // Description    
    generalFormenDescription = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="description"]'));
    projectManagerDescription = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="description"]'));
    estimatorDescription = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="1"]')).element(by.css('[data-test-field="description"]'));
    estimatorDescription2 = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="1"]')).element(by.css('[class="dx-texteditor-input"]'));
    newAddIndirectLaborDescription = element(by.css('[aria-rowindex="1"]')).element(by.css('input[role="textbox"]'));
   
    // Buttons
    addIndirectLaborButton = element(by.id('btnAddLabor'));
    deleteEstimatorTrashCan = element.all(by.id('deleteIndirectLaborImage')).get(2);
    
    // space off to the right of grid
    spaceOffToTheRightOfGrid = element(by.css('[class="col py-2"]'));

    // Hours
    generalForemanHours = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="hours"]'));
    generalForemanHours2 = element(by.css('[aria-rowindex="1"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));
    
    projectManagerHours = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="hours"]'));
    projectManagerHours2 = element(by.css('[aria-rowindex="2"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));
    
    estimatorHours = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[data-test-field="hours"]'));
    estimatorHours2 = element(by.css('[aria-rowindex="3"]')).element(by.css('[aria-colindex="2"]')).element(by.css('[class="dx-texteditor-input"]'));

    // Totals
    totalIndirectLaborHours = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));

    hoursHeader = element(by.css('[data-test-header="hours"]'));
    costHeader = element(by.css('[data-test-header="cost"]'));
    totalHeader = element(by.css('[data-test-header="total"]'));
    burdenTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Burden"]'));
    fringeTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Fringe"]'));
    hourlyCostTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Hourly Cost"]'));
    burdenTextBoxes = browser.element.all(by.css('[data-test-field="burden"]'));
    fringeTextBoxes = browser.element.all(by.css('[data-test-field="fringe"]'));
    hourlyCostTextBoxes = browser.element.all(by.css('[data-test-field="hourlyCost"]'));
    hoursTextBoxes = browser.element.all(by.css('[data-test-field="hours"]'));
    costTextBoxes = browser.element.all(by.css('[data-test-field="cost"]'));
    totalTextBoxes = browser.element.all(by.css('[data-test-field="total"]'));
    projectTotal = element.all(by.css('.total-value')).last();
    totalIndirectLabourCost = element.all(by.css('.closeout-footer-value')).last();
    totalLabourHoursTitle = browser.element.all(by.css('.total-title')).first();
    estimateTotalTitle = browser.element.all(by.css('.total-title')).last();
    totalIndirectLabourHoursFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(0);
    totalIndirectLabourCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(1);
    laborButton = element(by.id('btnNext'));
    
    static timeout = 5000;



    public async returnGeneralFormenDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalFormenDescription);

        return await this.generalFormenDescription.getText();

    };

    public async returnProjectManagerDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerDescription);

        return await this.projectManagerDescription.getText();

    };

    public async returnEstimatorDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        return await this.estimatorDescription.getText();

    };

    public async clickAddIndirectLaborButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.addIndirectLaborButton);

        await this.addIndirectLaborButton.click();
        
    };

    public async clickSpaceOffToTheRightOfGrid(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.spaceOffToTheRightOfGrid);

        await this.spaceOffToTheRightOfGrid.click();

    };

    public async returnNewAddIndirectLaborDescription(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.newAddIndirectLaborDescription);

        return await this.newAddIndirectLaborDescription.getText();

    };

    public async clickDeleteEstimatorTrashCan(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.deleteEstimatorTrashCan);

        await this.deleteEstimatorTrashCan.click();

    };

    public async returnIsEstimatorDescriptionPresent(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        return await this.estimatorDescription.isPresent();

    };

    public async enterValueInEstimatorDescription(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorDescription);

        this.estimatorDescription.click();
        await browser.sleep(5000);

        this.estimatorDescription2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async enterValueInGeneralForemanHours(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalForemanHours);

        await this.generalForemanHours.click();
        await browser.sleep(5000);

        await this.clickSpaceOffToTheRightOfGrid();
        await browser.sleep(5000);

        await this.generalForemanHours.click();
        await browser.sleep(5000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.generalForemanHours2);

        await this.generalForemanHours2.sendKeys(value);
        await browser.sleep(5000);

    };
 
    public async enterValueInProjectManagerHours(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerHours);

        await this.projectManagerHours.click();
        await browser.sleep(5000);

        await this.clickSpaceOffToTheRightOfGrid();
        await browser.sleep(5000);

        await this.projectManagerHours.click();
        await browser.sleep(5000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.projectManagerHours2);

        await this.projectManagerHours2.sendKeys(value);
        await browser.sleep(5000);

    };
    
    public async enterValueInEstimatorHours(value): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorHours);

        await this.estimatorHours.click();
        await browser.sleep(5000);

        await this.clickSpaceOffToTheRightOfGrid();
        await browser.sleep(5000);

        await this.estimatorHours.click();
        await browser.sleep(5000);

        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.estimatorHours2);

        await this.estimatorHours2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async returnTotalIndirectLaborHours(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutIndirectLaborPage.timeout, this.totalIndirectLaborHours);

        return await this.totalIndirectLaborHours.getText();

    };

    async getCostHeader(): Promise<string>{
        return await this.costHeader.getText();
    }

    async getTotalHeader(): Promise<string>{
        return await this.totalHeader.getText();
    }

    async getProjectTotal(): Promise<string>{
        return await this.projectTotal.getText();
    }

    async getTotalIndirectLaborCost(): Promise<string>{
        return await this.totalIndirectLabourCost.getText();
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

    async getAddIndirectLabourButtonText(): Promise<string>{
        return await this.addIndirectLaborButton.getText();
    }

    async getNewAddIndirectLabourDescription(): Promise<string>{
        return await this.newAddIndirectLaborDescription.getAttribute('value');
    }

    async getTotalIndirectLabourHoursFooterTitle(): Promise<string>{
        return await this.totalIndirectLabourHoursFooterTitle.getText();
    }

    async getTotalIndirectLabourCostFooterTitle(): Promise<string>{
        return await this.totalIndirectLabourCostFooterTitle.getText();
    }

    async isHoursColumnTitleDisplayed(): Promise<boolean> {
        return this.hoursHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async isCostColumnTitleDisplayed(): Promise<boolean> {
        return this.costHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isTotalColumnTitleDisplayed(): Promise<boolean> {
        return this.totalHeader.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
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

    async isHourlyCostColumnTitleDisplayed(): Promise<boolean> {
        return this.hourlyCostTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isHoursColumnTextboxesDisplayed(): Promise<number> {
        return this.hoursTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isCostColumnTextboxesDisplayed(): Promise<number> {
        return this.costTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

    async isTotalColumnTextboxesDisplayed(): Promise<number> {
        return this.totalTextBoxes.count().then((cnt) => {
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

    async isHourlyCostColumnTextboxesDisplayed(): Promise<number> {
        return this.hourlyCostTextBoxes.count().then((cnt) => {
            return cnt;
        });
    }

}; // end CloseoutIndirectLaborPage