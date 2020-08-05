import { browser, by, element } from 'protractor/built';
import { CloseoutDirectLaborPage } from '../../pages/closeout-direct-labor.page';
import { browserWaitUntilElementIsClickable } from '../../../common/utils/browser-wait-helper.util';

const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
export class CloseoutLaborPage {
    directLaborStartReviewButton = browser.element(by.id('crewRateBtn'));
    totalHoursDirectLaborFooter = element(by.css('[class="closeout-footer-hours"]')).element(by.css('[class="closeout-footer-value"]'));
    totalLaborCostDirectLaborFooter = element(by.css('[class="closeout-footer-labor"]')).element(by.css('[class="closeout-footer-value"]'));
    totalHoursDirectLabor = element(by.id('main-content')).all(by.css('[class="row"]')).first().all(by.css('[class="col-2"]')).get(0).all(by.tagName('strong')).first();
    totalCostDirectLabor = element(by.id('main-content')).all(by.css('[class="row"]')).first().all(by.css('[class="col-2"]')).get(1).all(by.tagName('strong')).last();

    async startOrReviewDirectLabor(): Promise<void> {
        await this.directLaborStartReviewButton.click();
        await browserWaitUntilElementIsClickable(closeoutDirectLaborPage.rateTableDropdown, 1000);
    }

    async getDirectLaborTotalHours(): Promise<string> {
        return this.totalHoursDirectLabor.getText();
    }

    async getDirectLaborTotalCost(): Promise<string> {
        return this.totalCostDirectLabor.getText();
    }

    async getFooterTotalHours(): Promise<string> {
        return this.totalHoursDirectLaborFooter.getText();
    }

    async getFooterTotalLaborCost(): Promise<string> {
        return this.totalLaborCostDirectLaborFooter.getText();
    }
}; 