import { element, by, browser, ElementFinder } from "protractor";
import { CloseoutPage } from "../../../pages/closeout.page";

export enum RateTables {
    AverageCrewRateTable = 'Average crew rate',
    CalculatedCrewRateTable = 'Calculated crew rate',
}

export class CloseoutDirectLaborPage {
    rateTableInputBox = browser.element(by.id('rateTypeSelect')).element(by.css('[class="ng-input"]')).element(by.tagName('input'));

    averageRatePerManHour = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));
    totalHours = element.all(by.css('[class="closeout-footer-labor"]')).get(0).element(by.css('[class="closeout-footer-value"]'));
    totalLaborCost = element.all(by.css('[class="closeout-footer-labor"]')).get(1).element(by.css('[class="closeout-footer-value"]'));
    projectTotal = element.all(by.css('.total-value')).last();
    averageCrewRateCostTextBox = browser.element(by.css('[data-test-field="cost"]'));

    getRateTableDropDownOption(rateTable: RateTables): ElementFinder {
        return browser.element(by.cssContainingText('span.ng-option-label', '' + rateTable));
    }

    async getAverageRatePerManHour(): Promise<string> {
        return await this.averageRatePerManHour.getText(); // ((quntity1 * total1) + (quntity2 * total2) + (quntity3 * total3)) / (quantity1 + quantity2 + quantity3)
    }

    async getTotalHours(): Promise<string> {
        return await this.totalHours.getText();
    }

    async getTotalLaborCost(): Promise<string> {
        return await this.totalLaborCost.getText();
    }

    async clickRateTableDropDownBox(): Promise<void> {
        await this.rateTableInputBox.click();
    }

    async selectTable(rateTable: RateTables): Promise<void> {
            await this.clickRateTableDropDownBox();
            const rateTableOptionDisplayed = await this.isRateTableOptionDisplayed(rateTable);
            if(rateTableOptionDisplayed === true){
                await this.getRateTableDropDownOption(rateTable).click();
            }
    }

    async isRateTableOptionDisplayed(rateTable: RateTables): Promise<boolean> {
        return await this.getRateTableDropDownOption(rateTable).isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    async getTotalLaborHours(): Promise<string> {
        const closeoutPage = new CloseoutPage();
    
        const totalLaborHours = await closeoutPage.getTotalLaborHours();
        return totalLaborHours;
      }
    
      async getProjectTotal(): Promise<string> {
        const closeoutPage = new CloseoutPage();
    
        const projectTotal = await closeoutPage.getProjectTotal();
        return projectTotal;
      }

    async getAvgCrewRateCostColumnTextboxesvalue(): Promise<string> {
        return this.averageCrewRateCostTextBox.getText();
    }
}
