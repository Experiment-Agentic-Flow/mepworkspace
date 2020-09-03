import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../../../src/libs/common/utils/browser-wait-helper.util';


export class CloseoutFinalPricingPage {

  materialSubTotal = browser.element.all(by.css('.final-pricing-subtotal p')).get(0);
  laborSubTotal = browser.element.all(by.css('.final-pricing-subtotal p')).get(1);
  rentalEquipmentSubTotal = browser.element.all(by.css('.final-pricing-subtotal p')).get(2);
  generalExpensesSubTotal = browser.element.all(by.css('.final-pricing-subtotal p')).get(3);
  subContractorsSubTotal = browser.element.all(by.css('.final-pricing-subtotal p')).get(4);

  materialTotal = browser.element.all(by.css('.final-pricing-total p')).get(0);
  laborTotal = browser.element.all(by.css('.final-pricing-total p')).get(1);
  rentalEquipmentTotal = browser.element.all(by.css('.final-pricing-total p')).get(2);
  generalExpensesTotal = browser.element.all(by.css('.final-pricing-total p')).get(3);
  subContractorsTotal = browser.element.all(by.css('.final-pricing-total p')).get(4);

  pricedItemTotalCost = browser.element.all(by.css('.line-item-total p')).get(0);
  directLaborTotalCost = browser.element.all(by.css('.line-item-total p')).get(1);
  breakdownFactoringTotalCost = browser.element.all(by.css('.line-item-total p')).get(2);
  indirectLaborTotalCost = browser.element.all(by.css('.line-item-total p')).get(3);

  estimateTotal = browser.element.all(by.css('.total-value')).last();
  totalLaborHoursValue = element.all(by.css('.total-value')).first();

  labourTitle = browser.element.all(by.css('.calc-title')).last();
  prelimsTitle = browser.element.all(by.css('.final-pricing-title')).get(0);
  overheadsTitle = browser.element.all(by.css('.final-pricing-title')).get(1);
  directLabourTitle = browser.element.all(by.css('.line-item-title')).get(1);
  inDirectLabourTitle = browser.element.all(by.css('.line-item-title')).get(3);
  totalLabourHoursTitle = browser.element.all(by.css('.footer-totals .total-title')).first();
  estimateTotalTitle = browser.element.all(by.css('.footer-totals .total-title')).last();

  materialTaxTextBox = browser.element.all(by.id('tax')).get(0);
  materialOverheadTextBox = browser.element.all(by.id('overhead')).get(0);
  materialMarkupTextBox = browser.element.all(by.id('markup')).get(0);

  laborTaxTextBox = browser.element.all(by.id('tax')).get(1);
  laborOverheadTextBox = browser.element.all(by.id('overhead')).get(1);
  laborMarkupTextBox = browser.element.all(by.id('markup')).get(1);

  rentalEquipmentAdjustmentsTextBox = browser.element.all(by.id('adjustment')).get(0);
  generalExpensesAdjustmentsTextBox = browser.element.all(by.id('adjustment')).get(1);
  subcontractorsAdjustmentsTextBox = browser.element.all(by.id('adjustment')).get(2);

  backToAllEstimatesButton = browser.element(by.id('closeoutNavEstimates'));

  async getMaterialSubTotal(): Promise<string> {
    return await this.materialSubTotal.getText();
  }

  async getLaborSubTotal(): Promise<string> {
    return await this.laborSubTotal.getText();
  }

  async getRentalEquipmentSubTotal(): Promise<string> {
    return await this.rentalEquipmentSubTotal.getText();
  }

  async getGeneralExpensesSubTotal(): Promise<string> {
    return await this.generalExpensesSubTotal.getText();
  }

  async getSubContractorsSubTotal(): Promise<string> {
    return await this.subContractorsTotal.getText();
  }

  async getMaterialTotal(): Promise<string> {
    return await this.materialTotal.getText();
  }

  async getLaborTotal(): Promise<string> {
    return await this.laborTotal.getText();
  }

  async getRentalEquipmentTotal(): Promise<string> {
    return await this.rentalEquipmentTotal.getText();
  }

  async getGeneralExpensesTotal(): Promise<string> {
    return await this.generalExpensesTotal.getText();
  }

  async getSubContractorsTotal(): Promise<string> {
    return await this.subContractorsTotal.getText();
  }

  async getPriceditemsTotalCost(): Promise<string> {
    return await this.pricedItemTotalCost.getText();
  }

  async getDirectLaborTotalCost(): Promise<string> {
    return await this.directLaborTotalCost.getText();
  }

  async getBreakdownfactoringTotalCost(): Promise<string> {
    return await this.breakdownFactoringTotalCost.getText();
  }

  async getIndirectLaborTotalCost(): Promise<string> {
    return await this.indirectLaborTotalCost.getText();
  }

  async getEstimateTotal(): Promise<string> {
    return await this.estimateTotal.getText();
  }

  async getTotalLaborHours(): Promise<string>{
    return await this.totalLaborHoursValue.getText();
}

  async getLaborTitleText(): Promise<string> {
    return await this.labourTitle.getText();
  }

  async getDirectLaborTitleText(): Promise<string> {
    return await this.directLabourTitle.getText();
  }

  async getIndirectLaborTitleText(): Promise<string> {
    return await this.inDirectLabourTitle.getText();
  }

  async getPrelimsTitleText(): Promise<string> {
    return await this.prelimsTitle.getText();
  }

  async getOverheadsTitleText(): Promise<string> {
    return await this.overheadsTitle.getText();
  }

  async getTotalLaborHoursTitleText(): Promise<string> {
    return await this.totalLabourHoursTitle.getText();
  }

  async getEstimateTotalTitleText(): Promise<string> {
    return await this.estimateTotalTitle.getText();
  }

  async isMaterialTaxTextboxDisplayed(): Promise<boolean> {
    return this.materialTaxTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isMaterialOverheadTextboxDisplayed(): Promise<boolean> {
    return this.materialOverheadTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isMaterialMarkupTextboxDisplayed(): Promise<boolean> {
    return this.materialMarkupTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isLaborTaxTextboxDisplayed(): Promise<boolean> {
    return this.laborTaxTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isLaborOverheadTextboxDisplayed(): Promise<boolean> {
    return this.laborOverheadTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isLaborMarkupTextboxDisplayed(): Promise<boolean> {
    return this.laborMarkupTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isRentalEquipmentsAdjustmentsTextboxDisplayed(): Promise<boolean> {
    return this.rentalEquipmentAdjustmentsTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isGeneralExpensesAdjustmentsTextboxDisplayed(): Promise<boolean> {
    return this.rentalEquipmentAdjustmentsTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async isSubcontractorsAdjustmentsTextboxDisplayed(): Promise<boolean> {
    return this.rentalEquipmentAdjustmentsTextBox.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
  }

  async clickOnBackToAllEstimatesButton(): Promise<void> {
    await this.backToAllEstimatesButton.click();
    await browserWaitUntilInvisibilityOf(this.estimateTotal, 120000);
}

}; 