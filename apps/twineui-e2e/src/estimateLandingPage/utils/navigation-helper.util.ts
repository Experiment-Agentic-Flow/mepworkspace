import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";

const estimateLandingPage = new EstimateLandingPage();

export class NavigateToEstimateUtil {
  static timeout = 60000;

  public async navigateToAnEstimate(indexNumber: number) {
    await estimateLandingPage.estimateList.get(indexNumber).click();
  };
};