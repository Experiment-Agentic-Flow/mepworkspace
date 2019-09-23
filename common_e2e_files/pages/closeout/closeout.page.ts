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

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.laborTab);

        return await this.laborTab.getText();

    };

    public async returnRentalEquipmentTabName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.rentalEquipmentTab);

        return await this.rentalEquipmentTab.getText();

    };

    public async returnGeneralExpensesTabName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.generalExpensesTab);

        return await this.generalExpensesTab.getText();

    };

    public async returnSubContractorsTabName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.subContractorsTab);

        return await this.subContractorsTab.getText();

    };

    public async returnFinalPricingTabName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.finalPricingTab);

        return await this.finalPricingTab.getText();

    };

    public async returnDirectLaborTitleName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborTitle);

        return await this.directLaborTitle.getText();

    };

    public async returnBreakdownFactoringTitleName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringTitle);

        return await this.breakdownFactoringTitle.getText();

    };

    public async returnIndirectLaborTitleName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborTitle);

        return await this.indirectLaborTitle.getText();

    };

    public async clickDirectLaborStartButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborStartButton);

        await this.directLaborStartButton.click();

    };

    public async clickIndirectLaborStartButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborStartButton);

        await this.indirectLaborStartButton.click();

    };

    public async clickBreakdownFactoringStartButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringStartButton);

        await this.breakdownFactoringStartButton.click();

    };

 
}; // end CloseoutPage