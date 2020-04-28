import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { browser } from "protractor";

const estimateLandingPage = new EstimateLandingPage();

export class NavigateToAnEstimateUtil {
  static timeout = 60000;

  public async navigateToAnEstimate(indexNumber: number) {
    await estimateLandingPage.estimateList.get(indexNumber).click();
    await browser.sleep(5000);
  };
};