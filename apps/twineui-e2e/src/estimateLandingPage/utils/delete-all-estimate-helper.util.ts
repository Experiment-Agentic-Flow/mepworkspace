import { browser } from "protractor";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { EstimateLandingPage } from "../pages/estimate-landing-page.page";

const estimateLandingPage = new EstimateLandingPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonEstimatesLandingPageData = require('../testData/data.json');

export class DeleteAllEstimatesUtil {

  public async deleteAllExistingEstimates(): Promise<void> {
    await estimateLandingPage.estimateList.count().then(async (estimateIist) => {
      if (estimateIist > 0) {
        for (let i = estimateIist; i > 0; i--) {
          await estimateLandingPage.clickEstimateMoreButton(0);
          await estimateLandingPage.clickEstimateMoreDeleteOption(0);
          await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
          await estimateLandingPage.clickEstimateDeleteConfModalDeleteButton();
          // await waitForTextToBePresentInElement(estimateLandingPage.estSnackbar, jsonEstimatesLandingPageData.snackbarText.delete);
          await browser.sleep(1000);
        };
      }
    });
  };
};