import { browser } from 'protractor/built';
import { DrawingsPage } from '../../../../page-models/estimates/estimate-setup/drawings.page';

export var _drawingsPage: DrawingsPage = new DrawingsPage();

export class DrawingsHelper {
  public async uploadSingleFileDrawingName(): Promise<any> {
    let drawingName = 'AutoCountDrawingPDF.pdf';

    await _drawingsPage.UploadFile(drawingName);
    await browser.sleep(5000);
  }

  public async verifyUploadSingleFileDrawingName(): Promise<any> {
    return await _drawingsPage.GetDrawingName(0);
  }
}
