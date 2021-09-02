import { browser } from 'protractor';
import { BrowserWaitHelper } from '../../../hcui-e2e/common/helpers/common/browser-wait.helper';
import { DrawingPage } from '../../../hcui-e2e/page-models/estimates/drawings/drawings.page';
import { DrawingsHelper } from '../../../hcui-e2e/common/helpers/estimates/estimate-setup/drawings.helper';

export class PerformanceHelper {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.DrawingPage = new DrawingPage();
    this.DrawingsHelper = new DrawingsHelper();
  }
  BrowserWaitHelper: BrowserWaitHelper;
  DrawingPage: DrawingPage;
  DrawingsHelper: DrawingsHelper;

  public async drawingUploadPerformanceTest(fileName) {
    let timeout = 3600000; // 1 hour to accommodate 800 page upload test

    await this.DrawingsHelper.UploadAnyDrawingFile(fileName);
    await this.BrowserWaitHelper.BrowserWaitUntilInvisibilityOf(this.DrawingPage.yellowDrawingConversionSpinner, timeout);
  }
} // end PerformanceHelper
