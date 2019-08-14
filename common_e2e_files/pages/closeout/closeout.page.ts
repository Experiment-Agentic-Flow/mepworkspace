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


    
    public returnLaborTabName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.laborTab);

        return this.laborTab.getText();

    };

    public returnRentalEquipmentTabName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.rentalEquipmentTab);

        return this.rentalEquipmentTab.getText();

    };

    public returnGeneralExpensesTabName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.generalExpensesTab);

        return this.generalExpensesTab.getText();

    };

    public returnSubContractorsTabName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.subContractorsTab);

        return this.subContractorsTab.getText();

    };

    public returnFinalPricingTabName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.finalPricingTab);

        return this.finalPricingTab.getText();

    };

    public returnDirectLaborTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborTitle);

        return this.directLaborTitle.getText();

    };

    public returnBreakdownFactoringTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringTitle);

        return this.breakdownFactoringTitle.getText();

    };

    public returnIndirectLaborTitleName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborTitle);

        return this.indirectLaborTitle.getText();

    };

    public clickDirectLaborStartButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.directLaborStartButton);

        this.directLaborStartButton.click();

    };

    public clickIndirectLaborStartButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.indirectLaborStartButton);

        this.indirectLaborStartButton.click();

    };

    public clickBreakdownFactoringStartButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutPage.timeout, this.breakdownFactoringStartButton);

        this.breakdownFactoringStartButton.click();

    };

 
}; // end CloseoutPage