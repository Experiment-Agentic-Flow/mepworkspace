import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';


 
export class CloseoutBreakdownFactoringPage {   

    
    
    // text    
    definingBreakdownsText = element(by.css('[class="breakdown-header"]'));    
    systemBreakdownText = element(by.css('[class="system-breakdown"]')).element(by.tagName('h4'));
    drawingBreakdownText =  element(by.css('[class="drawing-breakdown"]')).element(by.tagName('h4'));

    // Buttons
    addABreakdownButton = element(by.id('btnAddBreakdown'));
    deleteBreakdownTrashCanButton = element(by.id('deleteBreakdownImage'));
    removeBreakdownConfirmationButton = element(by.id('btnRemoveBreakdown'));
    switchBreakdownButton = element(by.id('btnSwitchBreakdown'));

    // Dropdowns
    breakdownDropdown = element(by.css('[class="dx-dropdowneditor-icon"]'));
    breakDownOptionInDropDown = browser.element.all(by.css('.dx-item.dx-list-item .dx-list-item-content'));

    // Breakdown list
    systemBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    drawingBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(1);

    // Global Factor section
    globalFactorTextBox = element(by.css('[data-test-field="globalFactor"]'));
    globalFactorTextBox2 = element(by.css('[class="dx-texteditor-container"]')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.css('[class="dx-texteditor-input"]'));
    totalGlobalHours = element(by.css('[data-test-field="totalGlobalHours"]'));

    // Other
    openSpaceOnPage = element(by.css('[class="breakdown-sidebar"]'));
    
    projectTotal = element.all(by.css('.total-value')).last();
    addBreakdownText = element(by.css('.set-breakdown-text'));
    unfactoredLabourHoursFooterTitle = element.all(by.css('.closeout-footer-title')).get(0);
    totalLabourFactorFooterTitle = element.all(by.css('.closeout-footer-title')).get(1);
    totalLabourHoursFooterTitle = element.all(by.css('.closeout-footer-title')).get(2);
    totalLabourHoursTitle = browser.element.all(by.css('.total-title')).first();
    estimateTotalTitle = browser.element.all(by.css('.total-title')).last();
    laborButton = element(by.id('btnNext'));

    static timeout = 15000;



    public async returnDefiningBreakdownsText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.definingBreakdownsText);

        return await this.definingBreakdownsText.getText();

    };

    public async clickAddABreakdownButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.addABreakdownButton);

        await this.addABreakdownButton.click();
        await browser.sleep(5000);

    };

    public async clickBreakdownDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.breakdownDropdown);

        await this.breakdownDropdown.click();
        await browser.sleep(5000);

    };

    public async selectSystemBreakdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdown);

        await this.systemBreakdown.click();
        await browser.sleep(5000);

    };

    public async returnSystemBreakdownText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        return await this.systemBreakdownText.getText();

    };

    public async selectDrawingBreakdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdown);

        await this.drawingBreakdown.click();
        await browser.sleep(5000);

    };

    public async returnDrawingBreakdownText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        return await this.drawingBreakdownText.getText();

    };

    public async clickDeleteBreakdownTrashCanButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.deleteBreakdownTrashCanButton);

        await this.deleteBreakdownTrashCanButton.click();
        await browser.sleep(5000);

    };

    public async clickRemoveBreakdownConfirmationButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.removeBreakdownConfirmationButton);

        await this.removeBreakdownConfirmationButton.click();
        await browser.sleep(5000);

    };
    
    public async returnIsSystemBreakdownTextPresent(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        return await this.systemBreakdownText.isPresent();

    };

    public async returnIsDrawingBreakdownTextPresent(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        return await this.drawingBreakdownText.isPresent();

    };

    public async enterValueInGlobalFactorTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.globalFactorTextBox);

        await this.globalFactorTextBox.click();
        await browser.sleep(5000);

        await this.globalFactorTextBox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async returnTotalGlobalHours(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.totalGlobalHours);

        return await this.totalGlobalHours.getText();

    };

    public async clickOpenSpaceOnPage(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.openSpaceOnPage);

        await this.openSpaceOnPage.click();
        await browser.sleep(5000);

    };

    public async clickSwitchBreakdownButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.switchBreakdownButton);

        await this.switchBreakdownButton.click();
        await browser.sleep(5000);

    };

    async getProjectTotal(): Promise<string>{
        return await this.projectTotal.getText();
    }

    async getAddBreakdownText(): Promise<string>{
        return await this.addBreakdownText.getText();
    }

    async getUnfactoredLabourHoursFooterTitle(): Promise<string>{
        return await this.unfactoredLabourHoursFooterTitle.getText();
    }

    async getTotalLabourFactorFooterTitle(): Promise<string>{
        return await this.totalLabourFactorFooterTitle.getText();
    }

    async getTotalLabourHoursFooterTitle(): Promise<string>{
        return await this.totalLabourHoursFooterTitle.getText();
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

    public async clickLaborButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.laborButton);
       
        await this.laborButton.click();
        await browser.sleep(5000);

    };

    async getAllBreakDownOptionsDisplayedInDropDownList() {
        const addBreakDownBy = [];
        await this.clickBreakdownDropdown();
        const noOfBreakdownOptions = await this.breakDownOptionInDropDown.count();
        for (let listIndex = 0; listIndex < noOfBreakdownOptions; listIndex++) {
            addBreakDownBy.push(await this.breakDownOptionInDropDown.get(listIndex).getText());
        }
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();
        return addBreakDownBy;
    }
    
}; // end CloseoutBreakdownFactoringPage