import { browser, element, by } from 'protractor';
import {
  waitForTextToBePresentInElement,
  browserWaitUntilElementIsClickable
} from '../../common/utils/browser-wait-helper.util';
import { EstimateLandingPage } from '../pages/estimate-landing-page.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { protractor } from 'protractor/built/ptor';

const estimateLandingPage = new EstimateLandingPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonEstimatesLandingPageData = require('../testData/data.json');

export class DeleteEstimatesUtil {
  static timeout = 30000;

  public async deleteAllExistingEstimates(): Promise<void> {
    await estimateLandingPage.estimateList.count().then(async estimateList => {
      if (estimateList > 0) {
        for (let i = estimateList; i > 0; i--) {
          await estimateLandingPage.clickEstimateMoreButton(0);
          await estimateLandingPage.clickEstimateMoreDeleteOption(0);
          await browser.driver
            .switchTo()
            .activeElement()
            .sendKeys(jsonCommon.textInput.delete);
          await estimateLandingPage.clickEstimateDeleteConfModalDeleteButton();
          await browserWaitUntilVisibilityOf(estimateLandingPage.estSnackbar, DeleteEstimatesUtil.timeout);
        }
      }
    });
  }

  public async deleteEstimateByName(estimateName: string) {
    const estimateMoreButton = await element(
      by.xpath(
        "//div[@id='estimate-name'][@title='" +
          estimateName +
          "']//ancestor::div[@id='estimate-row']//child::div[@class='col-auto more-menu']//child::more-menu//child::div//child::button"
      )
    );
    await browserWaitUntilElementIsClickable(estimateMoreButton, DeleteEstimatesUtil.timeout);
    await estimateMoreButton.click();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await browserWaitUntilElementIsClickable(estimateLandingPage.estTypeDeleteTextInput, DeleteEstimatesUtil.timeout);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete, protractor.Key.ENTER);
    await browserWaitUntilVisibilityOf(estimateLandingPage.estSnackbar, DeleteEstimatesUtil.timeout);
  }
}
