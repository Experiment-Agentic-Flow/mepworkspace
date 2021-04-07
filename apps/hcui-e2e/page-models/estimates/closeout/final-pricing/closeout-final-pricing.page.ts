import { browser, by, element, $, $$, protractor } from 'protractor/built';

export class CloseoutFinalPricingPage {
  materialSubTotal = browser.element.all(by.css('.final-pricing-subtotal p')).get(0);
  materialTotal = browser.element.all(by.css('.final-pricing-total p')).get(0);
  estimateTotal = browser.element.all(by.css('.total-value')).last();
  totalLaborHoursValue = element.all(by.css('.total-value')).first();

  async getMaterialSubTotal(): Promise<string> {
    return await this.materialSubTotal.getText();
  }

  async getMaterialTotal(): Promise<string> {
    return await this.materialTotal.getText();
  }

  async getEstimateTotal(): Promise<string> {
    return await this.estimateTotal.getText();
  }

  async getTotalLaborHours(): Promise<string> {
    return await this.totalLaborHoursValue.getText();
  }
}; 