import { element, by, browser, ElementFinder } from "protractor";

export enum RateTables {
    AverageCrewRateTable = 'Average crew rate',
    CalculatedCrewRateTable = 'Calculated crew rate'
}

export class CloseoutDirectLaborPage {
    rateTableInputBox = browser.element(by.id('rateTypeSelect')).element(by.css('[class="ng-input"]')).element(by.tagName('input'));

    averageRatePerManHour = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));
    totalHours = element.all(by.css('[class="closeout-footer-labor"]')).get(0).element(by.css('[class="closeout-footer-value"]'));
    totalLaborCost = element.all(by.css('[class="closeout-footer-labor"]')).get(1).element(by.css('[class="closeout-footer-value"]'));
    projectTotal = element.all(by.css('.total-value')).last();
    totalHoursDirectLaborFooter = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));
    totalLaborCostDirectLaborFooter = element(by.css('[class="closeout-footer-labor"]')).element(by.css('[class="closeout-footer-value"]'));
    totalHoursDirectLabor = element(by.css('[class="row"]')).all(by.css('[class="col-2"]')).get(0).all(by.tagName('strong')).first();
    totalCostDirectLabor = element(by.css('[class="row"]')).all(by.css('[class="col-2"]')).get(1).all(by.tagName('strong')).last();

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
        const selectedTable = await this.rateTableInputBox.getText();
        if (selectedTable !== rateTable) {
            await this.clickRateTableDropDownBox();
            await this.getRateTableDropDownOption(rateTable).click();
        }
    }

    async getProjectTotal(): Promise<string> {
        return this.projectTotal.getText();
    }

    async getTotalHoursDirectLabor(): Promise<string> {
        return this.totalHoursDirectLabor.getText();
    }

    async getTotalCostDirectLabor(): Promise<string> {
        return this.totalCostDirectLabor.getText();
    }

    async getTotalHoursDirectLaborFooter(): Promise<string> {
        return this.totalHoursDirectLaborFooter.getText();
    }

    async getTotalCostDirectLaborFooter(): Promise<string> {
        return this.totalLaborCostDirectLaborFooter.getText();
    }
}
