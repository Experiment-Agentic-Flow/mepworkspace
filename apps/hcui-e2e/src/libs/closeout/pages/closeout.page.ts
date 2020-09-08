import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/utils/browserWaitHelper.util';
import { CloseoutLaborPage } from '../labor/pages/closeout-labor.page';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { CloseoutGeneralExpensesPage } from '../general-expenses/pages/closeout-general-expenses.page';
import { CloseoutRentalEquipmentPage } from '../rental-equipment/pages/closeout-rental-equipment.page';

export class CloseoutPage {
    static timeout = 5000;

    laborTab = element(by.id('btnShowLaborPanel'));
    rentalEquipmentTab = element(by.id('btnShowEquipmentPanel'));
    generalExpensesTab = element(by.id('btnShowGEPanel'));
    subContractorsTab = element(by.id('btnShowSubContractPanel'));
    finalPricingTab = element(by.id('btnShowFinalPanel'));

    directLaborTitle = element.all(by.css('[class="col-6"]')).get(0);
    breakdownFactoringTitle = element.all(by.css('[class="col-6"]')).get(1);
    indirectLaborTitle = element.all(by.css('[class="col-6"]')).get(2);

    directLaborStartButton = element(by.id('crewRateBtn'));
    indirectLaborStartButton = element(by.id('btnIndirectLaborStart'));
    breakdownFactoringStartButton = element(by.id('breakBtn'));

    totalLabourCostTitle = browser.element.all(by.css('.closeout-footer-title')).last();
    totalLabourHoursTitle = browser.element.all(by.css('.total-title')).first();
    estimateTotalTitle = browser.element.all(by.css('.total-title')).last();

    totalLaborHours = browser.element.all(by.css('.total-value')).first();
    projectTotal = browser.element.all(by.css('.total-value')).last();

    async getTotalLaborHours(): Promise<string> {
        return await this.totalLaborHours.getText();
    }

    async getProjectTotal(): Promise<string> {
        return await this.projectTotal.getText();
    }

    async clickLaborTab() {
        await this.laborTab.click();
    }

    async clickRentalEquipmentTab() {
        const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();

        await this.rentalEquipmentTab.click();
        await browserWaitUntilElementIsClickable(closeoutRentalEquipmentPage.addRentalEquipmentButton, 5000);
    }

    async clickGeneralExpensesTab() {
        const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();

        await this.generalExpensesTab.click();
        await browserWaitUntilElementIsClickable(closeoutGeneralExpensesPage.addGeneralExpensesButton, 5000);
    }

    async clickSubContractorsTab() {
        await this.subContractorsTab.click();
    }

    async clickFinalPricingTab() {
        await this.finalPricingTab.click();
    }

    async getDirectLabourTitle(): Promise<string> {
        return await this.directLaborTitle.getText();
    }

    async getIndirectLabourTitle(): Promise<string> {
        return await this.indirectLaborTitle.getText();
    }

    async getTotalLabourCostTitle(): Promise<string> {
        return await this.totalLabourCostTitle.getText();
    }

    async getTotalLabourHoursTitle(): Promise<string> {
        return await this.totalLabourHoursTitle.getText();
    }

    async getEstimateTotalTitle(): Promise<string> {
        return await this.estimateTotalTitle.getText();
    }

    public async returnLaborTabName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.laborTab);

        return await this.laborTab.getText();
    };

    public async returnRentalEquipmentTabName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.rentalEquipmentTab);

        return await this.rentalEquipmentTab.getText();
    };

    public async returnGeneralExpensesTabName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.generalExpensesTab);

        return await this.generalExpensesTab.getText();
    };

    public async returnSubContractorsTabName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.subContractorsTab);

        return await this.subContractorsTab.getText();
    };

    public async returnFinalPricingTabName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.finalPricingTab);

        return await this.finalPricingTab.getText();
    };

    public async returnDirectLaborTitleName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborTitle);

        return await this.directLaborTitle.getText();
    };

    public async returnBreakdownFactoringTitleName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringTitle);

        return await this.breakdownFactoringTitle.getText();
    };

    public async returnIndirectLaborTitleName(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborTitle);

        return await this.indirectLaborTitle.getText();
    };

    public async clickDirectLaborStartButton(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborStartButton);

        await this.directLaborStartButton.click();
        await browser.sleep(5000);

    };

    public async clickIndirectLaborStartButton(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborStartButton);

        await this.indirectLaborStartButton.click();
        await browser.sleep(5000);
    };

    public async clickBreakdownFactoringStartButton(): Promise<any> {
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringStartButton);

        await this.breakdownFactoringStartButton.click();
        await browser.sleep(5000);
    };
}