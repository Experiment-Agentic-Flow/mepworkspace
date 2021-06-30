import { browser, by, element } from 'protractor/built';
import { DrawingPage } from '../../../hcui-e2e/page-models/estimates/drawings/drawings.page';
import { DrawingsHelper } from '../../../hcui-e2e/common/helpers/estimates/estimate-setup/drawings.helper';
import { HeaderPage } from '../../../hcui-e2e/page-models/common/header.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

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
          } else {
            await _navigationHelper.DirectlyTo(PagesResources.Customers);
          }
        await _estimateHelper.CreateFirstEstimate(_estimate)
        await _drawingsHelper.UploadAnyDrawingFile(drawingName);
     });

    afterAll(async()  => {
        await _estimateHelper.DeleteAllEstimates();
      })

    it('Should verify drawing name of uploaded file', async () => {
        expect(await _drawingPage.GetTextDrawingName(0)).toBe('AutoCountDrawingPDF');
    });

    it('Should verify drawing Uploaded Date Time Format', async () => {
      expect(await _drawingPage.GetTextDrawingUploadedDateTime(0)).toContain('Uploaded');
      expect(await _drawingPage.GetTextDrawingUploadedDateTime(0)).toContain(dateFormat(new Date(), "mmm d, yyyy"));
  });


});