import { browser, by, ElementFinder, protractor } from 'protractor/built';
import { CloseoutPage } from '../../pages/closeout.page';

export enum Sections {
    Material = "mep-finalmaterial",
    Labor = "mep-finallabor",
    RentalEquipment = "mep-finalrentalequipment",
    GeneralExpenses = "mep-finalgeneralexpense",
    SubContractors = "mep-finalsubcontractor",
    FooterMarkups = "footer-markups",
    FooterTotals = "footer-totals"
}
export enum Fields {
    Adjustment = "adjustment",
    Tax = "tax",
    Overhead = "overhead",
    Markup = "markup",
    SubTotal = "final-pricing-subtotal",
    Total = "final-pricing-total",
    TotalCost = "line-item-total",
    FooterTax = "footerTax",
    footerMarkup = "footerMarkup",
    footerOverhead = "footerOverhead"
}

const closeoutPage = new CloseoutPage();
export class CloseoutFinalPricingPage {
    finalPricingForm = browser.element(by.id('main-content')).element(by.tagName('mep-closeout')).element(by.tagName('mep-finalmaster'));
    finalPricingFooter = browser.element(by.id('main-content')).element(by.tagName('mep-closeout')).element(by.css('[class="footer"]'));

    allRowsInLabor = this.getSection(Sections.Labor).all(by.css('[class^="row line-item"]'));

    allFooterPricingTotals = this.getSection(Sections.FooterTotals).all(by.css('[class="total-value"]'));
    
    directLaborTotalCostElement = this.allRowsInLabor.get(0).element(by.css('[class="' + Fields.TotalCost + '"]'));
    breakdownFactoringTotalCostElement = this.allRowsInLabor.get(1).element(by.css('[class="' + Fields.TotalCost + '"]'));
    indirectLaborTotalCostElement = this.allRowsInLabor.get(2).element(by.css('[class="' + Fields.TotalCost + '"]'));

    directLaborViewLink = this.allRowsInLabor.get(0).element(by.cssContainingText('span.clickable-text.view-button', '(View)'));
    breakdownFactoringViewLink = this.allRowsInLabor.get(1).element(by.cssContainingText('span.clickable-text.view-button', '(View)'));
    indirectLaborViewLink = this.allRowsInLabor.get(0).element(by.cssContainingText('span.clickable-text.view-button', '(View)'));

    private getSection(section: Sections): ElementFinder { 
        if(section === Sections.FooterMarkups || section === Sections.FooterTotals){
            return this.finalPricingFooter.element(by.css('[class="'+section+'"]'));
        }
        return this.finalPricingForm.element(by.tagName('' + section));
    }

    private getField(section: Sections, field: Fields): ElementFinder { return this.getSection(section).element(by.id('' + field)) }
    private getFieldInputBox(section: Sections, field: Fields): ElementFinder { return this.getField(section, field).element(by.css('input[class="dx-texteditor-input"]')) }

    private getCalculatedValueElement(section: Sections, field: Fields): ElementFinder { return this.getSection(section).element(by.css("."+field+ " p")); }  

    private getViewLink(section: Sections): ElementFinder { return this.getSection(section).element(by.cssContainingText('span.clickable-text.view-button', '(View)')); }

    private async enterValue(section: Sections, field: Fields, value: number): Promise<void> {
        await this.getField(section, field).click();
        await this.getFieldInputBox(section, field).sendKeys(value);
        await browser.actions().sendKeys(protractor.Key.ENTER).perform();
        await browser.sleep(1000);
    }

    private async clickViewLink(section: Sections): Promise<void> {
        await this.getViewLink(section).click();
    }

    //Material
    async enterMaterialTax(tax: number): Promise<void> {
        await this.enterValue(Sections.Material, Fields.Tax, tax);
    }

    async enterMaterialOverhead(overhead: number): Promise<void> {
        await this.enterValue(Sections.Material, Fields.Overhead, overhead);
    }

    async enterMaterialMarkup(markup: number): Promise<void> {
        await this.enterValue(Sections.Material, Fields.Markup, markup);
    }

    async getMaterialSubTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.Material, Fields.SubTotal).getText();
    }

    async getMaterialTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.Material, Fields.Total).getText();
    }

    async getMaterialTotalCost(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.Material, Fields.TotalCost).getText();
    }

    async clickPricedItemsViewLink(): Promise<void> {
        await this.clickViewLink(Sections.Material);
    }

    //Labor
    async enterLaborTax(tax: number): Promise<void> {
        await this.enterValue(Sections.Labor, Fields.Tax, tax);
    }

    async enterLaborOverhead(overhead: number): Promise<void> {
        await this.enterValue(Sections.Labor, Fields.Overhead, overhead);
    }

    async enterLaborMarkup(markup: number): Promise<void> {
        await this.enterValue(Sections.Labor, Fields.Markup, markup);
    }

    async getLaborSubTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.Labor, Fields.SubTotal).getText();
    }

    async getLaborTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.Labor, Fields.SubTotal).getText();
    }

    async getDirectLaborTotalCost(): Promise<string> {
        return this.directLaborTotalCostElement.getText();
    }

    async clickDirectLaborViewLink(): Promise<void> {
        await this.directLaborViewLink.click();
    }

    async getBreakdownFactoringTotalCost(): Promise<string> {
        return this.breakdownFactoringTotalCostElement.getText();
    }

    async clickBreakdownFactoringViewLink(): Promise<void> {
        await this.breakdownFactoringViewLink.click();
    }

    async getIndirectLaborTotalCost(): Promise<string> {
        return this.indirectLaborTotalCostElement.getText();
    }

    async clickIndirectLaborViewLink(): Promise<void> {
        await this.indirectLaborViewLink.click();
    }

    //Rental Equipment
    async enterRentalEquipmentAdjustment(adjustment: number): Promise<void> {
        await this.enterValue(Sections.RentalEquipment, Fields.Adjustment, adjustment);
    }

    async getRentalEquipmentSubTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.RentalEquipment, Fields.SubTotal).getText();
    }

    async getRentalEquipmentTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.RentalEquipment, Fields.Total).getText();
    }

    async clickRentalEquipmentViewLink(): Promise<void> {
        await this.getViewLink(Sections.RentalEquipment).click();
    }

    //General Expenses
    async enterGeneralExpensesAdjustment(adjustment: number): Promise<void> {
        await this.enterValue(Sections.GeneralExpenses, Fields.Adjustment, adjustment);
    }

    async getGeneralExpensesSubTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.GeneralExpenses, Fields.SubTotal).getText();
    }

    async getGeneralExpensesTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.GeneralExpenses, Fields.Total).getText();
    }

    async clickGeneralExpensesViewLink(): Promise<void> {
        await this.clickViewLink(Sections.GeneralExpenses);
    }

    //Sub-contractors
    async enterSubContractorsAdjustment(adjustment: number): Promise<void> {
        await this.enterValue(Sections.SubContractors, Fields.Adjustment, adjustment);
    }

    async getSubContractorsSubTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.SubContractors, Fields.SubTotal).getText();
    }

    async getSubContractorsTotal(): Promise<string> {
        return await this.getCalculatedValueElement(Sections.SubContractors, Fields.Total).getText();
    }

    async clickSubContractorsViewLink(): Promise<void> {
        await this.clickViewLink(Sections.SubContractors);
    }

    //Footer
    async enterFooterTax(tax: number): Promise<void> {
        await this.enterValue(Sections.FooterMarkups, Fields.FooterTax, tax);
    }

    async enterFooterMarkup(markup: number): Promise<void> {
        await this.enterValue(Sections.FooterMarkups, Fields.footerMarkup, markup);
    }

    async enterFooterOverhead(overhead: number): Promise<void> {
        await this.enterValue(Sections.FooterMarkups, Fields.footerOverhead, overhead);
    }

    async getTotalLaborHours(): Promise<string> {
        const totalLaborHours = await closeoutPage.getTotalLaborHours();
        return totalLaborHours;
      }
    
      async getProjectTotal(): Promise<string> {
        const projectTotal = await closeoutPage.getProjectTotal();
        return projectTotal;
      }
}; 