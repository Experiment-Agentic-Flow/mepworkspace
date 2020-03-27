import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutPage {
    

    
    // tabs
    laborTab = element(by.id('btnShowLaborPanel'));
    rentalEquipmentTab = element(by.id('btnShowEquipmentPanel'));
    generalExpensesTab = element(by.id('btnShowGEPanel'));
    subContractorsTab = element(by.id('btnShowSubContractPanel'));
    finalPricingTab = element(by.id('btnShowFinalPanel'));

    // titles
    directLaborTitle = element.all(by.css('[class="col-6"]')).get(0);
    breakdownFactoringTitle = element.all(by.css('[class="col-6"]')).get(1);
    indirectLaborTitle = element.all(by.css('[class="col-6"]')).get(2);

    // buttons
    directLaborStartButton = element(by.id('crewRateBtn'));
    indirectLaborStartButton = element(by.id('btnIndirectLaborStart'));
    breakdownFactoringStartButton = element(by.id('breakBtn'));
    
    
    
    static timeout = 5000;


    
    public async returnLaborTabName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.laborTab);

        let results = await this.laborTab.getText();

        return results;

    };

    public async returnRentalEquipmentTabName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.rentalEquipmentTab);

        let results = await this.rentalEquipmentTab.getText();

        return results;

    };

    public async returnGeneralExpensesTabName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.generalExpensesTab);

        let results = await this.generalExpensesTab.getText();

        return results;

    };

    public async returnSubContractorsTabName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.subContractorsTab);

        let results = await this.subContractorsTab.getText();

        return results;

    };

    public async returnFinalPricingTabName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.finalPricingTab);

        let results = await this.finalPricingTab.getText();

        return results;

    };

    public async returnDirectLaborTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborTitle);

        let results = await this.directLaborTitle.getText();

        return results;

    };

    public async returnBreakdownFactoringTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringTitle);

        let results = await this.breakdownFactoringTitle.getText();

        return results;

    };

    public async returnIndirectLaborTitleName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborTitle);

        let results = await this.indirectLaborTitle.getText();

        return results;

    };

    public async clickDirectLaborStartButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborStartButton);

        await this.directLaborStartButton.click();

    };

    public async clickIndirectLaborStartButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborStartButton);

        await this.indirectLaborStartButton.click();

    };

    public async clickBreakdownFactoringStartButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringStartButton);

        await this.breakdownFactoringStartButton.click();

    };
 
}; // end CloseoutPage