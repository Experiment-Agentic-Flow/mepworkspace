import { browser } from 'protractor/built';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';

export class DrawingsHelper {
  constructor() {
    this.DrawingsPage = new DrawingsPage();
  }

  DrawingsPage: DrawingsPage;

  public async uploadSingleFileDrawingName() {
    const drawingName = 'AutoCountDrawingPDF.pdf';

    await this.DrawingsPage.UploadFile(drawingName);
    await browser.sleep(5000);
  }

  public async uploadAnyDrawingFile(drawingName) {    
    await this.DrawingsPage.UploadFile(drawingName);
    await browser.sleep(5000);
  }
}
