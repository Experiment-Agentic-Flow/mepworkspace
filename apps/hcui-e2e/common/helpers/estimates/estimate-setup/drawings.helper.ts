import { browser } from 'protractor/built';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';

export class DrawingsHelper {
  constructor() {
    this.DrawingsPage = new DrawingsPage();
  }

  DrawingsPage: DrawingsPage;

  public async UploadSingleFileDrawingName() {
    const drawingName = 'AutoCountDrawingPDF.pdf';

    await this.DrawingsPage.UploadFile(drawingName);
    await browser.sleep(5000);
  }

  public async UploadAnyDrawingFile(drawingName) {
    await this.DrawingsPage.ClickContinueWithDrawingsLink();
    await browser.sleep(3000);
    await this.DrawingsPage.UploadFile(drawingName);
    await browser.sleep(5000);
  }
}
