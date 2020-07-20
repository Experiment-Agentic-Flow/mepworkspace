import { browser, by } from 'protractor/built';
import { CloseoutDirectLaborPage } from '../../pages/closeout-direct-labor.page';
import { browserWaitUntilElementIsClickable } from '../../../common/utils/browser-wait-helper.util';

const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
export class CloseoutLaborPage {
    directLaborStartReviewButton = browser.element(by.id('crewRateBtn'));

    async startOrReviewDirectLabor(): Promise<void> {
        await this.directLaborStartReviewButton.click();
        await browserWaitUntilElementIsClickable(closeoutDirectLaborPage.rateTableDropdown, 1000);
    }
}; 