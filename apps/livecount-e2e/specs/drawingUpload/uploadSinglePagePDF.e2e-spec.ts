import { browser } from 'protractor/built';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { DrawingsHelper } from '../../../hcui-e2e/common/helpers/estimates/estimate-setup/drawings.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { DrawingPage } from '../../../hcui-e2e/page-models/estimates/drawings/drawings.page';

const dateFormat = require('dateformat');

describe('Upload single page pdf and verify drawing list', () => {
  const _estimate = new Estimate();
  const _headerPage = new HeaderPage();
  const _drawingPage = new DrawingPage();
  const _drawingsHelper = new DrawingsHelper();
  const _estimateHelper = new EstimatesHelper();
  const _navigationHelper = new NavigationHelper();
  const drawingName = 'AutoCountDrawingPDF.pdf';

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    };
    //else {
    //   await _navigationHelper.Logout();
    //   await browser.sleep(5000);
    //   await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    // }
    await _estimateHelper.DeleteAllEstimates();
    await _estimateHelper.CreateFirstEstimate(_estimate);
    await _drawingsHelper.UploadAnyDrawingFile(drawingName);
  });

  afterAll(async () => {
    await _estimateHelper.DeleteAllEstimates();
  });

  it('Should verify drawing name of uploaded file', async () => {
    expect(await _drawingPage.GetTextDrawingName(0)).toBe('AutoCountDrawingPDF');
  });

  it('Should verify drawing Uploaded Date Time Format', async () => {
    expect(await _drawingPage.GetTextDrawingUploadedDateTime(0)).toContain('Uploaded');
    expect(await _drawingPage.GetTextDrawingUploadedDateTime(0)).toContain(dateFormat(new Date(), 'mmm d, yyyy'));
  });
});
